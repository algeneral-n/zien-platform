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

    const { service, fileUrl, fileName } = await req.json();

    if (service === 'googledrive') {
      const ssoToken = await base44.asServiceRole.sso.getAccessToken(user.id);
      
      if (!ssoToken) {
        return Response.json({ 
          error: 'Not connected to Google Drive' 
        }, { status: 403 });
      }

      // تحميل الملف من URL
      const fileResponse = await fetch(fileUrl);
      const fileBlob = await fileResponse.blob();

      // رفع إلى Google Drive
      const metadata = {
        name: fileName,
        mimeType: fileBlob.type
      };

      const form = new FormData();
      form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
      form.append('file', fileBlob);

      const uploadResponse = await fetch(
        'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${ssoToken}`
          },
          body: form
        }
      );

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload to Google Drive');
      }

      const result = await uploadResponse.json();

      return Response.json({ 
        success: true,
        fileId: result.id
      });
    }

    return Response.json({ 
      error: 'Service not supported' 
    }, { status: 400 });

  } catch (error) {
    console.error('Upload error:', error);
    return Response.json({ 
      error: error.message 
    }, { status: 500 });
  }
});