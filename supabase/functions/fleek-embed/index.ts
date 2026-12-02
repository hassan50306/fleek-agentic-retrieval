const model = new Supabase.ai.Session("gte-small");

Deno.serve(async (request: Request) => {
  if (request.method !== "POST") return new Response(null, { status: 405 });

  const token = Deno.env.get("FLEEK_EMBED_TOKEN");
  if (!token || request.headers.get("x-fleek-embed-token") !== token) {
    return new Response(null, { status: 401 });
  }

  try {
    const body = await request.text();
    if (body.length > 16_384) return new Response(null, { status: 413 });
    const { texts } = JSON.parse(body) as { texts?: unknown };
    if (!Array.isArray(texts) || texts.length < 1 || texts.length > 6 ||
        !texts.every((text) => typeof text === "string" && text.trim().length > 0 && text.length <= 1_500)) {
      return Response.json({ error: "Provide one to six short texts." }, { status: 400 });
    }

    const embeddings: number[][] = [];
    for (const text of texts) {
      const embedding = await model.run(text, { mean_pool: true, normalize: true });
      embeddings.push(Array.from(embedding as ArrayLike<number>));
    }
    return Response.json({ embeddings });
  } catch (error) {
    if (error instanceof SyntaxError) return Response.json({ error: "Invalid JSON." }, { status: 400 });
    console.error("Catalog embedding failed", error instanceof Error ? error.name : "Unknown error");
    return Response.json({ error: "Embedding service unavailable." }, { status: 503 });
  }
});
