import { handleMcpRequest } from "../../mcp/server";

export const runtime = "nodejs";

function handle(request: Request) {
  return handleMcpRequest(request, { allowUnauthenticatedLoopback: process.env.NODE_ENV !== "production" });
}

export { handle as POST, handle as GET, handle as DELETE };
