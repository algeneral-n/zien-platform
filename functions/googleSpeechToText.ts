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

    // Get Google Cloud credentials from SSO
    const accessToken = await base44.asServiceRole.sso.getAccessToken(user.id);

    if (!accessToken) {
      return Response.json({ 
        error: 'Google SSO not configured. Please sign in with Google.' 
      }, { status: 403 });
    }

    const { 
      audio, 
      language = 'ar-SA',
      autoDetectLanguage = false,
      alternativeLanguages = ['en-US', 'fr-FR', 'de-DE']
    } = await req.json();

    if (!audio) {
      return Response.json({ error: 'Audio data required' }, { status: 400 });
    }

    // Prepare config with auto language detection if enabled
    const config = {
      encoding: 'WEBM_OPUS',
      sampleRateHertz: 48000,
      enableAutomaticPunctuation: true,
      model: 'latest_long',
      useEnhanced: true,
      profanityFilter: false
    };

    // Add language detection or specific language
    if (autoDetectLanguage) {
      config.languageCode = language;
      config.alternativeLanguageCodes = alternativeLanguages;
    } else {
      config.languageCode = language;
    }

    // Call Google Speech-to-Text API
    const response = await fetch(
      'https://speech.googleapis.com/v1/speech:recognize',
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          config: config,
          audio: {
            content: audio
          }
        })
      }
    );

    if (!response.ok) {
      const error = await response.text();
      return Response.json({ error: 'Google API error: ' + error }, { status: response.status });
    }

    const data = await response.json();
    
    const transcript = data.results?.[0]?.alternatives?.[0]?.transcript || '';
    const confidence = data.results?.[0]?.alternatives?.[0]?.confidence || 0;
    const detectedLanguage = data.results?.[0]?.languageCode || language;

    return Response.json({
      success: true,
      transcript: transcript,
      confidence: confidence,
      detectedLanguage: detectedLanguage,
      alternatives: data.results?.[0]?.alternatives?.slice(1, 3) || []
    });

  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});