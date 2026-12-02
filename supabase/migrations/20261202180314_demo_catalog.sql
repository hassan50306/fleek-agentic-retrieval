create schema fleek_demo;
revoke all on schema fleek_demo from public;
grant usage on schema fleek_demo to anon, authenticated;

-- The bundled repository uses the same small catalog tokenizer.
create function fleek_demo.lexical_words(input text)
returns text
language sql
immutable
set search_path = ''
as $$
  select coalesce(string_agg(
    case
      when length(word[1]) > 4 and word[1] like '%ies'
        then left(word[1], -3) || 'y'
      when length(word[1]) > 4 and word[1] ~ '(sses|shes|ches|xes)$'
        then left(word[1], -2)
      when length(word[1]) > 3 and word[1] like '%s' and word[1] not like '%ss'
        then left(word[1], -1)
      else word[1]
    end, ' ' order by position), '')
  from regexp_matches(lower(input), '[a-z0-9]+', 'g') with ordinality as words(word, position)
$$;
revoke all on function fleek_demo.lexical_words(text) from public;
grant execute on function fleek_demo.lexical_words(text) to anon, authenticated;

create table fleek_demo.suppliers (
  id text primary key,
  profile jsonb not null check (jsonb_typeof(profile) = 'object')
);

create table fleek_demo.lots (
  id text primary key,
  supplier_id text not null references fleek_demo.suppliers(id),
  status text not null check (status in ('active', 'sold_out', 'inactive')),
  published_at timestamptz,
  payload jsonb not null check (jsonb_typeof(payload) = 'object'),
  check (status = 'inactive' or published_at is not null),
  searchable tsvector generated always as (
    to_tsvector('pg_catalog.simple', fleek_demo.lexical_words(
      coalesce(payload->>'title','') || ' ' || coalesce(payload->>'searchText','')
    ))
  ) stored
);

create index fleek_catalog_searchable on fleek_demo.lots using gin (searchable) where status = 'active';
create index fleek_catalog_newest on fleek_demo.lots (published_at desc, id) where status = 'active';

alter table fleek_demo.suppliers enable row level security;
alter table fleek_demo.lots enable row level security;
create policy catalog_supplier_read on fleek_demo.suppliers for select to anon, authenticated using (true);
create policy catalog_lot_read on fleek_demo.lots for select to anon, authenticated using (status <> 'inactive');
grant select on fleek_demo.suppliers, fleek_demo.lots to anon, authenticated;

create function public.fleek_catalog_lot(listing_id text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select payload
  from fleek_demo.lots
  where id = listing_id and status <> 'inactive'
$$;

create function public.fleek_catalog_search(query text, filters jsonb, page integer)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with request as (
    select
      plainto_tsquery('pg_catalog.simple', fleek_demo.lexical_words(left(coalesce(query, ''), 256))) as terms,
      coalesce(filters, '{}'::jsonb) as selections,
      coalesce(filters->>'sort', 'relevance') as sort_by,
      24 * (greatest(1, least(10000, coalesce(page, 1))) - 1) as row_offset
  ),
  matches as (
    select
      lot.id,
      row_number() over (
        order by
          case when request.sort_by = 'price-asc' then (lot.payload->>'price')::numeric end asc,
          case when request.sort_by = 'price-desc' then (lot.payload->>'price')::numeric end desc,
          case when request.sort_by = 'unit-asc' then (lot.payload->>'unit')::numeric end asc,
          case when request.sort_by = 'rating-desc' then (lot.payload->>'rating')::numeric end desc,
          case when request.sort_by = 'relevance' and numnode(request.terms) > 0 then
            to_tsvector('pg_catalog.simple', fleek_demo.lexical_words(lot.payload->>'title')) @@ request.terms
          end desc,
          lot.published_at desc,
          lot.id collate "C"
      ) as position
    from fleek_demo.lots as lot cross join request
    where lot.status = 'active'
      and (numnode(request.terms) = 0 or lot.searchable @@ request.terms)
      and (not coalesce((request.selections->>'sale')::boolean, false) or lot.payload->>'was' is not null)
      and (request.selections->>'minRating' is null or (lot.payload->>'rating')::numeric >= (request.selections->>'minRating')::numeric)
      and (request.selections->>'totalMin' is null or (lot.payload->>'price')::numeric >= (request.selections->>'totalMin')::numeric)
      and (request.selections->>'totalMax' is null or (lot.payload->>'price')::numeric <= (request.selections->>'totalMax')::numeric)
      and (request.selections->>'unitMin' is null or (lot.payload->>'unit')::numeric >= (request.selections->>'unitMin')::numeric)
      and (request.selections->>'unitMax' is null or (lot.payload->>'unit')::numeric <= (request.selections->>'unitMax')::numeric)
      and not exists (
        select 1
        from (values
          ('departments', jsonb_build_array(lot.payload->'department')),
          ('bundleTypes', jsonb_build_array(lot.payload->'bundleType')),
          ('categories', lot.payload->'categories'),
          ('brands', lot.payload->'brands'),
          ('sizes', lot.payload->'sizes'),
          ('grades', jsonb_build_array(lot.payload->'grade'))
        ) as facet(name, listing_values)
        cross join lateral (
          select case when jsonb_typeof(request.selections->facet.name) = 'array'
            then request.selections->facet.name else '[]'::jsonb end as chosen
        ) as selection
        where jsonb_array_length(selection.chosen) > 0
          and not (facet.listing_values ?| array(select jsonb_array_elements_text(selection.chosen)))
      )
  ),
  cards as (
    select jsonb_agg(
      jsonb_strip_nulls(jsonb_build_object(
        'id', lot.id, 'title', lot.payload->'title', 'image', lot.payload->'image',
        'price', lot.payload->'price', 'unit', lot.payload->'unit', 'was', lot.payload->'was',
        'choice', lot.payload->'choice', 'discount', lot.payload->'discount', 'rating', lot.payload->'rating',
        'category', lot.payload->'category', 'quantity', lot.payload->'quantity', 'status', lot.status,
        'shippingIncluded', lot.payload->'shippingIncluded',
        'imageAlt', coalesce(lot.payload->'imageAlt', lot.payload->'title')
      )) order by matches.position
    ) as items
    from matches
    join fleek_demo.lots as lot on lot.id = matches.id
    where matches.position > (select row_offset from request)
      and matches.position <= (select row_offset + 24 from request)
  ),
  facet_values as (
    select facet.name, entry.value
    from fleek_demo.lots as lot
    cross join lateral (values
      ('departments', jsonb_build_array(lot.payload->'department')),
      ('bundleTypes', jsonb_build_array(lot.payload->'bundleType')),
      ('categories', lot.payload->'categories'),
      ('brands', lot.payload->'brands'),
      ('sizes', lot.payload->'sizes'),
      ('grades', jsonb_build_array(lot.payload->'grade'))
    ) as facet(name, listing_values)
    cross join lateral jsonb_array_elements_text(facet.listing_values) as entry(value)
    where lot.status = 'active'
  ),
  facet_groups as (
    select name, jsonb_agg(distinct value collate "C" order by value collate "C") as options
    from facet_values
    group by name
  ),
  totals as (
    select count(*) as total from matches
  )
  select jsonb_build_object(
    'items', coalesce(cards.items, '[]'::jsonb),
    'total', totals.total,
    'hasMore', totals.total > request.row_offset + 24,
    'facets', '{"departments":[],"bundleTypes":[],"categories":[],"brands":[],"sizes":[],"grades":[]}'::jsonb
      || coalesce((select jsonb_object_agg(name, options) from facet_groups), '{}'::jsonb)
  )
  from request cross join cards cross join totals
$$;

revoke all on function public.fleek_catalog_lot(text) from public;
revoke all on function public.fleek_catalog_search(text, jsonb, integer) from public;
grant execute on function public.fleek_catalog_lot(text) to anon, authenticated;
grant execute on function public.fleek_catalog_search(text, jsonb, integer) to anon, authenticated;
