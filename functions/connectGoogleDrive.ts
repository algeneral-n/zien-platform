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

    // استخدام Google OAuth الحالي مع scope جديد
    const ssoToken = await base44.asServiceRole.sso.getAccessToken(user.id);
    
    if (!ssoToken) {
      // إذا لم يكن هناك توكن، نعيد رابط للمصادقة
      const scopes = [
        'https://www.googleapis.com/auth/drive.file',
        'https://www.googleapis.com/auth/drive.readonly'
      ];
      
      return Response.json({
        needsAuth: true,
        message: 'يرجى المصادقة مع Google Drive',
        scopes
      });
    }

    // حفظ معلومات الاتصال
    const storage = await base44.entities.UserStorage.filter({ user_email: user.email });
    
    const connectedServices = storage.length > 0 
      ? storage[0].connected_services || [] 
      : [];
    
    if (!connectedServices.some(s => s.id === 'googledrive')) {
      connectedServices.push({
        id: 'googledrive',
        name: 'Google Drive',
        connected_at: new Date().toISOString()
      });
      
      if (storage.length > 0) {
        await base44.asServiceRole.entities.UserStorage.update(storage[0].id, {
          connected_services: connectedServices
        });
      } else {
        await base44.asServiceRole.entities.UserStorage.create({
          user_email: user.email,
          connected_services: connectedServices
        });
      }
    }

    return Response.json({ 
      success: true,
      message: 'تم الاتصال بنجاح'
    });

  } catch (error) {
    console.error('Google Drive connection error:', error);
    return Response.json({ 
      error: error.message 
    }, { status: 500 });
  }
});