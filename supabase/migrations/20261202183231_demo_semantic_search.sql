create extension if not exists vector with schema extensions;

create table fleek_demo.lot_embeddings (
  lot_id text primary key references fleek_demo.lots(id) on delete cascade,
  source_hash text not null,
  embedding extensions.vector(384) not null
);

alter table fleek_demo.lot_embeddings enable row level security;
grant select on fleek_demo.lot_embeddings to anon, authenticated;
create policy catalog_embedding_read on fleek_demo.lot_embeddings
  for select to anon, authenticated using (
    exists (select 1 from fleek_demo.lots where id = lot_id and status = 'active')
  );

-- The small demo catalog uses exact cosine distance over eligible offers.
-- A null embedding preserves the same constraints during lexical fallback.
create function public.fleek_catalog_semantic_search(
  query text, query_embedding extensions.vector, criteria jsonb, filters jsonb, page integer
)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with request as (
    select
      plainto_tsquery('pg_catalog.simple', fleek_demo.lexical_words(left(coalesce(query, ''), 256))) as terms,
      coalesce(criteria, '{}'::jsonb) as brief,
      coalesce(filters, '{}'::jsonb) as selected,
      coalesce(filters->>'sort', 'relevance') as sort_by,
      24 * (greatest(1, least(10000, coalesce(page, 1))) - 1) as row_offset
  ),
  distances as materialized (
    select lot.id, query_embedding operator(extensions.<=>) vectors.embedding as distance
    from fleek_demo.lots as lot
    join fleek_demo.lot_embeddings as vectors
      on vectors.lot_id = lot.id and vectors.source_hash = md5(lot.payload->>'searchText')
    where query_embedding is not null and lot.status = 'active'
  ),
  cutoff as (
    select least(0.18, min(distance) + 0.045) as distance from distances
  ),
  candidates as (
    select lot.id, lot.payload, lot.status, lot.published_at, offer.data, request.sort_by,
      distances.distance,
      numnode(request.terms) > 0 and lot.searchable @@ request.terms as keyword_match
    from fleek_demo.lots as lot
    cross join request
    left join distances on distances.id = lot.id
    cross join lateral (
      select variant.data
      from jsonb_array_elements(lot.payload->'variants') as variant(data)
      where (variant.data->>'stock')::integer > 0
        and (request.brief->>'exactQuantity' is null or (variant.data->>'quantity')::integer = (request.brief->>'exactQuantity')::integer)
        and (request.brief->>'minQuantity' is null or (variant.data->>'quantity')::integer >= (request.brief->>'minQuantity')::integer)
        and (request.brief->>'maxQuantity' is null or (variant.data->>'quantity')::integer <= (request.brief->>'maxQuantity')::integer)
        and (request.brief->>'unitMax' is null or (variant.data->>'unit')::numeric <= (request.brief->>'unitMax')::numeric)
        and (request.brief->>'totalMax' is null or (variant.data->>'price')::numeric <= (request.brief->>'totalMax')::numeric)
        and (request.selected->>'unitMin' is null or (variant.data->>'unit')::numeric >= (request.selected->>'unitMin')::numeric)
        and (request.selected->>'unitMax' is null or (variant.data->>'unit')::numeric <= (request.selected->>'unitMax')::numeric)
        and (request.selected->>'totalMin' is null or (variant.data->>'price')::numeric >= (request.selected->>'totalMin')::numeric)
        and (request.selected->>'totalMax' is null or (variant.data->>'price')::numeric <= (request.selected->>'totalMax')::numeric)
        and (not coalesce((request.selected->>'sale')::boolean, false) or variant.data->>'was' is not null)
      order by (variant.data->>'price')::numeric, variant.data->>'id'
      limit 1
    ) as offer
    where lot.status = 'active'
      and (query_embedding is not null or numnode(request.terms) = 0 or lot.searchable @@ request.terms)
      and (request.brief->>'grade' is null or lot.payload->>'grade' = request.brief->>'grade')
      and (request.brief->>'bundleType' is null or lot.payload->>'bundleType' = request.brief->>'bundleType')
      and (request.brief->>'shipTo' is null or (lot.payload->'shipTo') ? (request.brief->>'shipTo'))
      and (request.selected->>'minRating' is null or (lot.payload->>'rating')::numeric >= (request.selected->>'minRating')::numeric)
      and not exists (
        select 1 from (values
          ('departments', jsonb_build_array(lot.payload->'department')),
          ('bundleTypes', jsonb_build_array(lot.payload->'bundleType')),
          ('categories', lot.payload->'categories'),
          ('brands', lot.payload->'brands'),
          ('sizes', lot.payload->'sizes'),
          ('grades', jsonb_build_array(lot.payload->'grade'))
        ) as facet(name, listing_values)
        where jsonb_typeof(request.selected->facet.name) = 'array'
          and request.selected->facet.name <> '[]'::jsonb
          and not (facet.listing_values ?| array(select jsonb_array_elements_text(request.selected->facet.name)))
      )
  ),
  ranked as (
    select *,
      row_number() over (
        order by
          case when sort_by = 'price-asc' then (data->>'price')::numeric end asc,
          case when sort_by = 'price-desc' then (data->>'price')::numeric end desc,
          case when sort_by = 'unit-asc' then (data->>'unit')::numeric end asc,
          case when sort_by = 'rating-desc' then (payload->>'rating')::numeric end desc,
          coalesce(distance, 1) - case when keyword_match then 0.12 else 0 end,
          published_at desc,
          id collate "C"
      ) as position
    from candidates
    where query_embedding is null or keyword_match or distance <= (select distance from cutoff)
  ),
  totals as (select count(*) as total from ranked),
  cards as (
    select jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
      'id', ranked.id, 'title', payload->'title', 'image', payload->'image',
      'price', data->'price', 'unit', data->'unit', 'quantity', data->'quantity',
      'was', data->'was', 'matchedOfferId', data->'id',
      'choice', payload->'choice', 'rating', payload->'rating', 'category', payload->'category',
      'discount', case when (data->>'was')::numeric > (data->>'price')::numeric
        then round(100 * (1 - (data->>'price')::numeric / (data->>'was')::numeric)) end,
      'status', status, 'shippingIncluded', payload->'shippingIncluded',
      'imageAlt', payload->'imageAlt'
    )) order by position) as items
    from ranked cross join request
    where position > request.row_offset and position <= request.row_offset + 24
  ),
  facets as (
    select facet.name, jsonb_agg(distinct entry.value collate "C" order by entry.value collate "C") as options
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
    group by facet.name
  )
  select jsonb_build_object(
    'items', coalesce(cards.items, '[]'::jsonb),
    'total', totals.total,
    'hasMore', totals.total > request.row_offset + 24,
    'facets', '{"departments":[],"bundleTypes":[],"categories":[],"brands":[],"sizes":[],"grades":[]}'::jsonb
      || coalesce((select jsonb_object_agg(name, options) from facets), '{}'::jsonb)
  )
  from request cross join cards cross join totals
$$;

revoke all on function public.fleek_catalog_semantic_search(text, extensions.vector, jsonb, jsonb, integer) from public;
grant execute on function public.fleek_catalog_semantic_search(text, extensions.vector, jsonb, jsonb, integer) to anon, authenticated;
