import { readFileSync } from "node:fs";

const catalog = JSON.parse(readFileSync(new URL("../data/catalog.json", import.meta.url), "utf8"));
const asSqlJson = (data) => `'${JSON.stringify(data).replaceAll("'", "''")}'::jsonb`;

process.stdout.write(`-- Generated from data/catalog.json by scripts/seed-catalog.mjs.
begin;

insert into fleek_demo.suppliers (id, profile)
select supplier->>'id', supplier
from jsonb_array_elements(${asSqlJson(catalog.suppliers)}) as supplier
on conflict (id) do update set profile = excluded.profile;

insert into fleek_demo.lots (id, supplier_id, status, published_at, payload)
select lot->>'id', lot->>'supplierId', lot->>'status', (lot->>'publishedAt')::timestamptz, lot
from jsonb_array_elements(${asSqlJson(catalog.lots)}) as lot
on conflict (id) do update set
  supplier_id = excluded.supplier_id,
  status = excluded.status,
  published_at = excluded.published_at,
  payload = excluded.payload;

commit;
`);
