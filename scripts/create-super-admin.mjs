#!/usr/bin/env node
/**
 * Creates the first Super Admin for Studio OS. Run it by hand, in a terminal:
 *
 *   npm run admin:create-first
 *
 * It asks for everything it needs and takes no options, so nothing private ends
 * up in the terminal's history. It writes to the database in DATABASE_URL, and
 * refuses if a Super Admin already exists. Run `npm run db:generate` first.
 */
import { existsSync } from "node:fs";
import * as nodeModule from "node:module";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);

/** Stops with a message that is safe to show. */
class Stop extends Error {}

/** Lets plain Node read the app's own TypeScript files, which use Next.js-style imports. */
function readAppFiles() {
  if (typeof nodeModule.registerHooks !== "function" || !process.features.typescript) {
    throw new Stop(`This needs Node 22.18 or newer, or Node 24. You have ${process.versions.node}.`);
  }
  const src = new URL("src/", root).href;
  nodeModule.registerHooks({
    resolve(specifier, context, next) {
      // This is a server, so the "server-only" guard may pass.
      if (specifier === "server-only") return next(specifier, { ...context, conditions: [...context.conditions, "react-server"] });
      if (specifier === "next/headers") return next("next/headers.js", context);
      if (context.parentURL?.startsWith(src) && /^(@\/|\.)/.test(specifier)) {
        const file = new URL(`${specifier.replace(/^@\//, src)}.ts`, context.parentURL);
        if (existsSync(file)) return next(file.href, context);
      }
      return next(specifier, context);
    },
  });
}

function prompts() {
  let hidden = false;
  const screen = new Writable({
    write(chunk, encoding, done) {
      if (!hidden) process.stdout.write(chunk, encoding);
      done();
    },
  });
  const cancel = new AbortController();
  const rl = createInterface({ input: process.stdin, output: screen, terminal: true, historySize: 0 });
  // Ctrl+C and Ctrl+D.
  rl.on("SIGINT", () => cancel.abort());
  rl.on("close", () => cancel.abort());

  return {
    ask: (question) => rl.question(question, { signal: cancel.signal }),
    /** Shows nothing at all while typing. */
    async askHidden(question) {
      process.stdout.write(question);
      hidden = true;
      try {
        return await rl.question("", { signal: cancel.signal });
      } finally {
        hidden = false;
        process.stdout.write("\n");
      }
    },
    close: () => rl.close(),
  };
}

let db;
let terminal;
let saving = false;

try {
  // The extra text is not repeated here: it could be a password.
  if (process.argv.length > 2) throw new Stop("This command takes no options. Run it on its own and answer its questions.");
  if (!process.stdin.isTTY || !process.stdout.isTTY) throw new Stop("Run this yourself in a terminal such as PowerShell. It doesn't accept piped input.");

  const envFile = fileURLToPath(new URL(".env", root));
  if (existsSync(envFile)) process.loadEnvFile(envFile);
  if (process.env.VERCEL || process.env.CI || process.env.NODE_ENV === "production") throw new Stop("This runs only on your own computer, not on a server or in production mode.");

  readAppFiles();
  const load = (name) => import(new URL(`src/lib/server/studio/${name}.ts`, root).href);
  const { inspectStudioEnv } = await load("env");
  const settings = inspectStudioEnv();
  if (!settings.ok) throw new Stop(`Studio OS isn't configured:\n- ${settings.problems.join("\n- ")}`);

  const { getDb } = await load("db");
  const { createFirstSuperAdmin, emailSchema, nameSchema, passwordLimits, requireNoSuperAdmin } = await load("first-super-admin");

  const target = new URL(settings.env.DATABASE_URL);
  const database = decodeURIComponent(target.pathname.slice(1));
  console.log(`\nThis creates the first Super Admin for Studio OS. Press Ctrl+C to cancel.\n\nDatabase: ${database}\nHost:     ${target.hostname}\n`);

  terminal = prompts();
  const { ask, askHidden } = terminal;
  if ((await ask("Type the database name to continue: ")).trim() !== database) throw new Stop("That isn't the database name. Nothing was created.");

  console.log("Checking the database…");
  db = getDb();
  await requireNoSuperAdmin(db);

  /** Repeats a question until the answer is valid. */
  const askFor = async (question, schema, problem) => {
    for (;;) {
      const answer = schema.safeParse(await ask(question));
      if (answer.success) return answer.data;
      console.log(problem);
    }
  };
  const name = await askFor("Name: ", nameSchema, "Enter a name of up to 100 characters.");
  const email = await askFor("Email: ", emailSchema, "Enter an email address, like name@example.com.");

  const { minPasswordLength: min, maxPasswordLength: max } = await passwordLimits();
  console.log(`\nChoose a password of ${min} to ${max} characters. Nothing appears while you type.`);
  let password;
  while (password === undefined) {
    const first = await askHidden("Password: ");
    if (first.length < min || first.length > max) console.log(`Use ${min} to ${max} characters.`);
    else if ((await askHidden("Same password again: ")) !== first) console.log("Those didn't match. Try again.");
    else password = first;
  }

  console.log(`\nName:  ${name}\nEmail: ${email}\nRole:  Super Admin\n`);
  if ((await ask('Type "yes" to create this account: ')).trim().toLowerCase() !== "yes") throw new Stop("Cancelled. Nothing was created.");
  terminal.close();

  console.log("Saving…");
  saving = true;
  await createFirstSuperAdmin({ name, email, password });
  console.log("Done. The Super Admin can now log in at /admin/login.");
} catch (error) {
  process.exitCode = 1;
  if (error instanceof Stop || error?.name === "SetupRefused") console.error(`\n${error.message}`);
  else if (error?.name === "AbortError") console.error("\nCancelled. Nothing was created.");
  else {
    // The full error can contain connection details, so show only its type and code.
    console.error(`\nFailed: ${error?.name ?? "Error"} ${error?.code ?? ""}`.trimEnd());
    console.error(
      saving
        ? "The account was either saved completely or not at all. Run this again: it stops if the account exists."
        : "Nothing was created.",
    );
  }
} finally {
  terminal?.close();
  await db?.$disconnect();
}
