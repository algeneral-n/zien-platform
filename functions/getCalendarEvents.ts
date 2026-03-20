import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

const API_KEY = "9ccf0525c6734d148e99846452d5b769";

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    let user: any = null;
    const reqApiKey = req.headers.get("api_key") || req.headers.get("x-api-key");
    if (reqApiKey === API_KEY) {
      user = { id: "flutter-user", email: "api@rare4n.app" };
    } else {
      try { user = await base44.auth.me(); } catch(e) { /* ignore */ }
    }

    if (!user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get OAuth access token
    const accessToken = await base44.asServiceRole.connectors.getAccessToken('googlecalendar');
    
    if (!accessToken) {
      return Response.json({ 
        error: 'Please authorize Google Calendar access' 
      }, { status: 403 });
    }

    // Get request parameters
    const { timeMin, timeMax, maxResults = 10 } = await req.json().catch(() => ({}));

    // Build Calendar API URL
    const url = new URL('https://www.googleapis.com/calendar/v3/calendars/primary/events');
    url.searchParams.set('timeMin', timeMin || new Date().toISOString());
    if (timeMax) url.searchParams.set('timeMax', timeMax);
    url.searchParams.set('maxResults', maxResults.toString());
    url.searchParams.set('singleEvents', 'true');
    url.searchParams.set('orderBy', 'startTime');

    // Call Google Calendar API
    const response = await fetch(url.toString(), {
      headers: { 'Authorization': `Bearer ${accessToken}` }
    });

    if (!response.ok) {
      console.error('Google Calendar API error:', response.status);
      return Response.json({ 
        error: 'Failed to fetch calendar events' 
      }, { status: response.status });
    }

    const data = await response.json();
    
    return Response.json({
      success: true,
      events: data.items || [],
      user: user.email
    });

  } catch (error) {
    console.error('Calendar function error:', error);
    return Response.json({
      error: 'Internal server error',
      details: error.message
    }, { status: 500 });
  }
});