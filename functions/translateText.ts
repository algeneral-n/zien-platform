const API_KEY = "9ccf0525c6734d148e99846452d5b769";

Deno.serve(async (req) => {
  try {
    const reqApiKey = req.headers.get("api_key") || req.headers.get("x-api-key");
    if (reqApiKey !== API_KEY) return Response.json({ error: "Unauthorized" }, { status: 401 });
    const user = { id: "flutter-user", email: "api@rare4n.app" };

    const { text, target = 'ar', source } = await req.json().catch(() => ({}));
    if (!text) return Response.json({ error: 'text is required' }, { status: 400 });

    const apiKey = Deno.env.get('GOOGLE_API_KEY');
    if (!apiKey) return Response.json({ error: 'Missing GOOGLE_API_KEY' }, { status: 500 });

    const url = new URL('https://translation.googleapis.com/language/translate/v2');
    url.searchParams.set('key', apiKey);

    const r = await fetch(url.toString(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ q: text, target, source })
    });

    const data = await r.json();
    return Response.json({ success: true, data });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
});