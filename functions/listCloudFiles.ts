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

    const { service } = await req.json();

    if (service === 'googledrive') {
      const ssoToken = await base44.asServiceRole.sso.getAccessToken(user.id);
      
      if (!ssoToken) {
        return Response.json({ 
          error: 'Not connected to Google Drive' 
        }, { status: 403 });
      }

      // استعلام ملفات Google Drive
      const response = await fetch(
        'https://www.googleapis.com/drive/v3/files?pageSize=20&fields=files(id,name,mimeType,size,webViewLink,modifiedTime)',
        {
          headers: {
            'Authorization': `Bearer ${ssoToken}`
          }
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch Google Drive files');
      }

      const data = await response.json();
      
      const files = data.files.map(file => ({
        id: file.id,
        name: file.name,
        size: file.size ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : 'Folder',
        webUrl: file.webViewLink,
        modifiedTime: file.modifiedTime,
        type: file.mimeType
      }));

      return Response.json({ files });
    }

    return Response.json({ 
      error: 'Service not supported yet' 
    }, { status: 400 });

  } catch (error) {
    console.error('List files error:', error);
    return Response.json({ 
      error: error.message 
    }, { status: 500 });
  }
});