import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const { lots } = JSON.parse(readFileSync(new URL("../data/catalog.json", import.meta.url), "utf8"));
const { NEXT_PUBLIC_SUPABASE_URL: url, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: key, FLEEK_EMBED_TOKEN: token } = process.env;
if (!url || !key || !token) throw new Error("Set the Supabase URL, publishable key, and FLEEK_EMBED_TOKEN.");

const active = lots.filter((lot) => lot.status === "active");
const batchSize = 6;
const escapeSql = (value) => "'" + value.replaceAll("'", "''") + "'";
const rows = [];
for (let start = 0; start < active.length; start += batchSize) {
  const batch = active.slice(start, start + batchSize);
  const response = await fetch(new URL("/functions/v1/fleek-embed", url), {
    method: "POST",
    headers: { apikey: key, "x-fleek-embed-token": token, "Content-Type": "application/json" },
    body: JSON.stringify({ texts: batch.map((lot) => lot.searchText) }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`Embedding batch failed with HTTP ${response.status}.`);

  const { embeddings } = await response.json();
  if (!Array.isArray(embeddings) || embeddings.length !== batch.length ||
      !embeddings.every((embedding) => Array.isArray(embedding) && embedding.length === 384 && embedding.every(Number.isFinite))) {
    throw new Error("Invalid 384-dimensional catalog embeddings.");
  }

  for (const [index, lot] of batch.entries()) {
    const hash = createHash("md5").update(lot.searchText, "utf8").digest("hex");
    rows.push(`  (${escapeSql(lot.id)}, ${escapeSql(hash)}, '${JSON.stringify(embeddings[index])}'::extensions.vector)`);
  }
}

process.stdout.write([
  "insert into fleek_demo.lot_embeddings (lot_id, source_hash, embedding) values",
  rows.join(",\n"),
  "on conflict (lot_id) do update set source_hash = excluded.source_hash, embedding = excluded.embedding;",
  "",
].join("\n"));
