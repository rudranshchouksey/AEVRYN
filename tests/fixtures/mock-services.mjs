// HTTPS stand-ins for the form destination, the alert service and the Upstash
// REST API. Runs inside the test process, on this computer only (127.0.0.2).
import { createServer } from "node:https";

export const HOST = "127.0.0.2";

export async function startMocks({ port, key, cert, token }) {
  const fresh = () => ({ hook: "ok", alert: "ok", store: "ok", hooks: [], alerts: [], commands: [], db: new Map(), skew: 0 });
  const state = fresh();
  state.reset = () => Object.assign(state, fresh());
  const now = () => Date.now() + state.skew;

  const get = (k) => {
    const e = state.db.get(k);
    if (e?.exp && e.exp <= now()) state.db.delete(k);
    return state.db.get(k);
  };
  const run = ([name, k, ...a]) => {
    const opts = a.map((x) => String(x).toUpperCase());
    const e = get(k);
    if (name === "GET") return e?.v ?? null;
    if (name === "DEL") return +state.db.delete(k);
    if (name === "INCR") {
      const v = Number(e?.v ?? 0) + 1;
      state.db.set(k, { v, exp: e?.exp });
      return v;
    }
    if (name === "EXPIRE") {
      if (!e || (opts.includes("NX") && e.exp)) return 0;
      e.exp = now() + a[0] * 1000;
      return 1;
    }
    if (name === "SET") {
      if (opts.includes("NX") && e) return null;
      const i = opts.indexOf("EX");
      state.db.set(k, { v: a[0], exp: i > 0 ? now() + a[i + 1] * 1000 : undefined });
      return "OK";
    }
    throw new Error(`mock store: unexpected ${name}`);
  };

  const server = createServer({ key, cert }, (req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", async () => {
      const send = (code, data = "ok", headers = {}) => res.writeHead(code, headers).end(typeof data === "string" ? data : JSON.stringify(data));
      if (req.url === "/store/pipeline") {
        if (state.store === "down") return send(503);
        if (req.headers.authorization !== `Bearer ${token}`) return send(401, { error: "unauthorised" });
        const commands = JSON.parse(body);
        state.commands.push(...commands);
        return send(
          200,
          commands.map((c) => ({ result: run(c) })),
        );
      }
      if (req.url === "/alert") {
        state.alerts.push(body);
        return send(state.alert === "ok" ? 200 : 500);
      }
      if (req.url.startsWith("/hook/")) {
        state.hooks.push({ url: req.url, headers: req.headers, body });
        if (state.hook === "slow") await new Promise((r) => setTimeout(r, 1500));
        if (state.hook === "timeout") return void setTimeout(() => res.destroy(), 14_000);
        if (state.hook === "drop") return req.socket.destroy();
        if (state.hook === "redirect") return send(302, "", { location: "/hook/elsewhere" });
        return send(state.hook === "fail" ? 500 : 200);
      }
      send(404);
    });
  });
  await new Promise((r) => server.listen(port, HOST, r));
  state.close = () =>
    new Promise((r) => {
      server.closeAllConnections();
      server.close(r);
    });
  return state;
}
