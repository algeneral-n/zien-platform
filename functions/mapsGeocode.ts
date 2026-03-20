const API_KEY = "9ccf0525c6734d148e99846452d5b769";

Deno.serve(async (req) => {
  try {
    const reqApiKey = req.headers.get("api_key") || req.headers.get("x-api-key");
    if (reqApiKey !== API_KEY) return Response.json({ error: "Unauthorized" }, { status: 401 });
    const user = { id: "flutter-user", email: "api@rare4n.app" };

    const { address, lat, lng, language = 'ar', region } = await req.json().catch(() => ({}));
    const apiKey = Deno.env.get('GOOGLE_API_KEY');
    if (!apiKey) return Response.json({ error: 'Missing GOOGLE_API_KEY' }, { status: 500 });

    let url;
    if (address) {
      url = new URL('https://maps.googleapis.com/maps/api/geocode/json');
      url.searchParams.set('address', address);
    } else if (typeof lat === 'number' && typeof lng === 'number') {
      url = new URL('https://maps.googleapis.com/maps/api/geocode/json');
      url.searchParams.set('latlng', `${lat},${lng}`);
    } else {
      return Response.json({ error: 'Provide address or lat/lng' }, { status: 400 });
    }

    if (language) url.searchParams.set('language', language);
    if (region) url.searchParams.set('region', region);
    url.searchParams.set('key', apiKey);

    const r = await fetch(url.toString());
    const data = await r.json();
    return Response.json({ success: true, data });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
});