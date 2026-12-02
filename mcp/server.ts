import { timingSafeEqual } from "node:crypto";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { addToCart, addToCartInput, addToCartOutput, CartError, checkout, checkoutInput, checkoutOutput } from "./cart.ts";
import {
  bundleDetailsInput,
  bundleDetailsOutput,
  getBundleDetails,
  searchBundles,
  searchBundlesInput,
  searchBundlesOutput,
} from "./catalog.ts";

const maxRequestBytes = 32 * 1024;
const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

export function isLoopback(hostname: string) {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1" || hostname === "[::1]";
}

function localHostHeader(request: Request) {
  const header = request.headers.get("host");
  if (!header) return false;
  try {
    return isLoopback(new URL(`http://${header}`).hostname);
  } catch {
    return false;
  }
}

function authorized(request: Request, allowUnauthenticatedLoopback: boolean) {
  const token = process.env.FLEEK_MCP_TOKEN?.trim();
  if (!token) {
    return allowUnauthenticatedLoopback && isLoopback(new URL(request.url).hostname) && localHostHeader(request);
  }

  const bearer = request.headers.get("authorization")?.match(/^Bearer (\S+)$/i)?.[1];
  if (!bearer) return false;
  const presented = Buffer.from(bearer);
  const expected = Buffer.from(token);
  return presented.length === expected.length && timingSafeEqual(presented, expected);
}

function rpcError(status: number, code: number, message: string, headers?: HeadersInit) {
  return Response.json({ jsonrpc: "2.0", id: null, error: { code, message } }, { status, headers });
}

function toolResponse(result: Record<string, unknown>): CallToolResult {
  return { content: [{ type: "text", text: JSON.stringify(result) }], structuredContent: result };
}

function catalogUnavailable(): CallToolResult {
  return { isError: true, content: [{ type: "text", text: "The catalog could not be read. Try again." }] };
}

function cartToolFailure(error: unknown): CallToolResult {
  if (!(error instanceof CartError)) return catalogUnavailable();
  return { isError: true, content: [{ type: "text", text: error.message }] };
}

function storefrontOrigin(requestUrl: URL) {
  const configured = process.env.FLEEK_STOREFRONT_URL?.trim();
  if (!configured) return isLoopback(requestUrl.hostname) ? "http://127.0.0.1:3011" : undefined;

  try {
    const url = new URL(configured);
    if (url.username || url.password || url.pathname !== "/" || url.search || url.hash) return undefined;
    if (url.protocol === "https:" || (url.protocol === "http:" && isLoopback(url.hostname))) return url.origin;
  } catch {
    return undefined;
  }
}

function createServer(requestUrl: URL) {
  const server = new McpServer({ name: "fleek-catalog", version: "0.1.0" });
  server.registerTool("search_bundles", {
    title: "Search wholesale bundles",
    description: "Find wholesale bundles by garment type, style or brand. Pass quantity, grade, maximum GBP prices, bundle type and shipping destination separately when the buyer provided them. Results contain sample-catalog offers and their listing and offer IDs.",
    inputSchema: searchBundlesInput,
    outputSchema: searchBundlesOutput,
    annotations: readOnly,
  }, async (input) => {
    try {
      return toolResponse(await searchBundles(input));
    } catch {
      return catalogUnavailable();
    }
  });
  server.registerTool("get_bundle_details", {
    title: "Get bundle details",
    description: "Read the current price, availability and composition for a listing. Use a listing ID and the offer ID from search results when the buyer is asking about that specific bundle size.",
    inputSchema: bundleDetailsInput,
    outputSchema: bundleDetailsOutput,
    annotations: readOnly,
  }, async (input) => {
    try {
      return toolResponse(await getBundleDetails(input));
    } catch {
      return catalogUnavailable();
    }
  });
  server.registerTool("add_to_cart", {
    title: "Add to preview cart",
    description: "Set the total bundle count of an exact offer in the buyer's preview cart after they ask to add it. Pass the listing ID and offer ID from a result, and the prior cart if available. Returns a cart snapshot without reserving any stock.",
    inputSchema: addToCartInput,
    outputSchema: addToCartOutput,
    annotations: readOnly,
  }, async (input) => {
    try {
      return toolResponse(await addToCart(input));
    } catch (error) {
      return cartToolFailure(error);
    }
  });
  server.registerTool("checkout", {
    title: "Open mock checkout",
    description: "Recheck the preview cart and return a link for the buyer to open in the demo storefront. This creates no order and takes no payment.",
    inputSchema: checkoutInput,
    outputSchema: checkoutOutput,
    annotations: readOnly,
  }, async (input) => {
    try {
      return toolResponse(await checkout(input, storefrontOrigin(requestUrl)));
    } catch (error) {
      return cartToolFailure(error);
    }
  });
  return server;
}

async function parseRequestBody(request: Request): Promise<{ data: unknown } | { error: Response }> {
  const reader = request.body?.getReader();
  if (!reader) return { error: rpcError(400, -32700, "A JSON request is required.") };

  let size = 0;
  let body = "";
  const decoder = new TextDecoder();
  try {
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      size += chunk.value.byteLength;
      if (size > maxRequestBytes) {
        void reader.cancel().catch(() => {});
        return { error: rpcError(413, -32600, "Request body too large.") };
      }
      body += decoder.decode(chunk.value, { stream: true });
    }
    return { data: JSON.parse(body + decoder.decode()) as unknown };
  } catch {
    return { error: rpcError(400, -32700, "Invalid JSON request.") };
  } finally {
    reader.releaseLock();
  }
}

export async function handleMcpRequest(
  request: Request,
  options: { allowUnauthenticatedLoopback?: boolean } = {},
): Promise<Response> {
  const requestUrl = new URL(request.url);
  const origin = request.headers.get("origin");
  if (origin && origin !== requestUrl.origin) {
    return rpcError(403, -32000, "Origin is not allowed.");
  }
  if (!authorized(request, options.allowUnauthenticatedLoopback === true)) {
    return rpcError(401, -32000, "A valid bearer token is required.", { "WWW-Authenticate": "Bearer" });
  }
  // This server has no persistent SSE stream or session to delete.
  if (request.method !== "POST") {
    return rpcError(405, -32000, "Only POST is supported.", { Allow: "POST" });
  }
  if (Number(request.headers.get("content-length")) > maxRequestBytes) {
    return rpcError(413, -32600, "Request body too large.");
  }

  const parsed = await parseRequestBody(request);
  if ("error" in parsed) return parsed.error;

  const server = createServer(requestUrl);
  const transport = new WebStandardStreamableHTTPServerTransport({
    enableJsonResponse: true,
    sessionIdGenerator: undefined,
  });

  try {
    await server.connect(transport);
    return await transport.handleRequest(request, { parsedBody: parsed.data });
  } catch {
    return rpcError(500, -32603, "The MCP request could not be completed.");
  } finally {
    await server.close();
  }
}
