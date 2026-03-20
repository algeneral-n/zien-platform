const API_KEY = "9ccf0525c6734d148e99846452d5b769";

const ELEVENLABS_API_KEY = Deno.env.get("ELEVENLABS_API_KEY");
const VOICE_ID = Deno.env.get("VOICE_ID") || "21m00Tcm4TlvDq8ikWAM"; // Default voice

Deno.serve(async (req) => {
  try {
    const reqApiKey = req.headers.get("api_key") || req.headers.get("x-api-key");
    if (reqApiKey !== API_KEY) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    const user = { id: "flutter-user", email: "api@rare4n.app" };

    if (!ELEVENLABS_API_KEY) {
      return Response.json({ error: 'ElevenLabs API key not configured' }, { status: 500 });
    }

    const { 
      text, 
      language = 'ar',
      voice_id = VOICE_ID,
      speed = 1.0,
      stability = 0.5,
      similarity_boost = 0.75
    } = await req.json();

    if (!text) {
      return Response.json({ error: 'Text is required' }, { status: 400 });
    }

    // Adjust speed by modifying text (ElevenLabs doesn't have direct speed control)
    const speedAdjustedSettings = {
      stability: stability,
      similarity_boost: similarity_boost,
      style: speed > 1.2 ? 0.7 : speed < 0.8 ? 0.3 : 0.5,
      use_speaker_boost: true
    };

    // Call ElevenLabs API
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voice_id}`,
      {
        method: 'POST',
        headers: {
          'Accept': 'audio/mpeg',
          'xi-api-key': ELEVENLABS_API_KEY,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          text: text,
          model_id: "eleven_multilingual_v2",
          voice_settings: speedAdjustedSettings
        })
      }
    );

    if (!response.ok) {
      const error = await response.text();
      return Response.json({ error: 'ElevenLabs API error: ' + error }, { status: response.status });
    }

    // Get audio data
    const audioBuffer = await response.arrayBuffer();
    
    // Upload to Base44 storage
    const audioBlob = new Blob([audioBuffer], { type: 'audio/mpeg' });
    const formData = new FormData();
    formData.append('file', audioBlob, 'speech.mp3');

    const uploadResponse = await fetch(`${Deno.env.get('BASE44_API_URL')}/storage/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${req.headers.get('authorization')?.replace('Bearer ', '')}`
      },
      body: formData
    });

    const uploadData = await uploadResponse.json();

    return Response.json({
      success: true,
      audio_url: uploadData.file_url,
      voice_id: voice_id,
      language: language,
      speed: speed
    });

  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});