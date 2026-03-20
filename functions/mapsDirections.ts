const API_KEY = "9ccf0525c6734d148e99846452d5b769";

Deno.serve(async (req) => {
  try {
    const reqApiKey = req.headers.get("api_key") || req.headers.get("x-api-key");
    if (reqApiKey !== API_KEY) return Response.json({ error: "Unauthorized" }, { status: 401 });
    const user = { id: "flutter-user", email: "api@rare4n.app" };

    const {
      origin,
      destination,
      mode = 'driving',
      language = 'ar'
    } = await req.json().catch(() => ({}));

    if (!origin || !destination) {
      return Response.json({ error: 'origin and destination are required' }, { status: 400 });
    }

    const apiKey = Deno.env.get('GOOGLE_API_KEY');
    if (!apiKey) return Response.json({ error: 'Missing GOOGLE_API_KEY' }, { status: 500 });

    const url = new URL('https://maps.googleapis.com/maps/api/directions/json');
    url.searchParams.set('origin', origin);
    url.searchParams.set('destination', destination);
    url.searchParams.set('mode', mode);
    url.searchParams.set('language', language);
    url.searchParams.set('key', apiKey);

    const r = await fetch(url.toString());
    const data = await r.json();
    return Response.json({ success: true, data });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
});