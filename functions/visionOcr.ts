const API_KEY = "9ccf0525c6734d148e99846452d5b769";

Deno.serve(async (req) => {
  try {
    const reqApiKey = req.headers.get("api_key") || req.headers.get("x-api-key");
    if (reqApiKey !== API_KEY) return Response.json({ error: "Unauthorized" }, { status: 401 });
    const user = { id: "flutter-user", email: "api@rare4n.app" };

    const { imageUrl, feature = 'DOCUMENT_TEXT_DETECTION' } = await req.json().catch(() => ({}));
    if (!imageUrl) return Response.json({ error: 'imageUrl is required' }, { status: 400 });

    const apiKey = Deno.env.get('GOOGLE_API_KEY');
    if (!apiKey) return Response.json({ error: 'Missing GOOGLE_API_KEY' }, { status: 500 });

    const url = new URL('https://vision.googleapis.com/v1/images:annotate');
    url.searchParams.set('key', apiKey);

    const body = {
      requests: [
        {
          image: { source: { imageUri: imageUrl } },
          features: [{ type: feature }]
        }
      ]
    };

    const r = await fetch(url.toString(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    const data = await r.json();
    return Response.json({ success: true, data });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
});