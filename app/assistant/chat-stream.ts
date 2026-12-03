import type { BundleCard, SearchBundlesInput } from "../../mcp/catalog";

export type ChatEvent =
  | { type: "text"; delta: string }
  | { type: "bundles"; bundles: BundleCard[] }
  | { type: "brief"; brief: SearchBundlesInput }
  | { type: "error"; message: string }
  | { type: "done" };

async function responseError(response: Response) {
  try {
    const { error } = await response.json();
    if (typeof error === "string") return error;
  } catch {
    // A proxy or framework error may return a non-JSON response.
  }
  return "The search couldn’t start. Try again.";
}

export async function readChatStream(response: Response, onEvent: (event: ChatEvent) => void) {
  if (!response.ok) throw new Error(await responseError(response));
  if (!response.body) throw new Error("The assistant returned an empty response. Try again.");

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  let complete = false;

  function readLine(line: string) {
    if (!line.trim()) return;
    const event = JSON.parse(line) as ChatEvent;
    if (event.type === "error") throw new Error(event.message);
    if (event.type === "done") complete = true;
    onEvent(event);
  }

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      const lines = (buffer + value).split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) readLine(line);
    }
    readLine(buffer);
    if (!complete) throw new Error("The response was interrupted. Try again to finish your search.");
  } finally {
    await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
}
