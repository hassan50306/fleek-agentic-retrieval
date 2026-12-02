import { createServer } from "node:http";
import { Readable } from "node:stream";
import { handleMcpRequest, isLoopback } from "./server.ts";

const port = Number(process.env.PORT ?? 3012);
const tokenConfigured = !!process.env.FLEEK_MCP_TOKEN?.trim();
const host = (process.env.FLEEK_MCP_HOST?.trim() || "127.0.0.1")
  .replace(/^\[(::1)\]$/, "$1");
const loopback = isLoopback(host);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Provide a valid MCP server port.");
if (!loopback && !tokenConfigured) throw new Error("Set FLEEK_MCP_TOKEN before binding outside loopback.");

const origin = new URL(`http://${host.includes(":") ? `[${host}]` : host}:${port}`).origin;
const server = createServer(async (incoming, outgoing) => {
  try {
    const url = new URL(incoming.url ?? "/", origin);
    if (url.origin !== origin || url.pathname !== "/mcp") {
      const healthy = url.origin === origin && url.pathname === "/healthz" && incoming.method === "GET";
      outgoing.writeHead(healthy ? 200 : 404, { "content-type": "text/plain; charset=utf-8" });
      outgoing.end(healthy ? "ok" : "Not found");
      return;
    }

    const headers = new Headers();
    for (const [name, value] of Object.entries(incoming.headers)) {
      if (value !== undefined) headers.set(name, Array.isArray(value) ? value.join(", ") : value);
    }

    const method = incoming.method ?? "GET";
    const init: RequestInit & { duplex?: "half" } = { method, headers };
    if (method === "POST") {
      init.body = Readable.toWeb(incoming) as BodyInit;
      init.duplex = "half";
    } else {
      incoming.resume();
    }

    const response = await handleMcpRequest(new Request(url, init), { allowUnauthenticatedLoopback: loopback });
    outgoing.writeHead(response.status, Object.fromEntries(response.headers));
    outgoing.end(Buffer.from(await response.arrayBuffer()));
  } catch {
    if (!outgoing.headersSent) outgoing.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
    outgoing.end("The MCP request could not be completed.");
  }
});
server.listen(port, host, () => {
  console.log(`Fleek MCP listening on ${origin}/mcp`);
});
