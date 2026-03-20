Deno.serve(async (req) => {
  const key = Deno.env.get('GOOGLE_MAPS_API_KEY');
  
  console.log('API Key exists:', !!key);
  console.log('API Key length:', key?.length);
  
  if (!key) {
    return Response.json({ error: 'API key not configured' }, { status: 500 });
  }
  
  return Response.json({ key });
});