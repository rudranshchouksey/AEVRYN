// Mock enquiry webhook for testing the dormant live path. Usage: node mock-webhook.mjs <port> <logFile>
import { createServer } from "node:http";
import { appendFileSync, writeFileSync } from "node:fs";
const [, , port, log] = process.argv;
writeFileSync(log, "");
let mode = "ok";
createServer((req, res) => {
  if (req.url === "/mode/ok" || req.url === "/mode/fail") {
    mode = req.url.split("/")[2];
    res.end(mode);
    return;
  }
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    appendFileSync(log, JSON.stringify({ method: req.method, url: req.url, body }) + "\n");
    res.statusCode = mode === "ok" ? 200 : 500;
    res.end(mode);
  });
}).listen(+port, () => console.log("mock listening", port));
