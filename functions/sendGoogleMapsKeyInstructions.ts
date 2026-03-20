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
        // Send email with Google Maps API Key instructions
        await base44.asServiceRole.integrations.Core.SendEmail({
            to: user.email,
            subject: 'كيفية الحصول على Google Maps API Key',
            body: `
مرحباً ${user.full_name},

إليك خطوات الحصول على Google Maps API Key:

📋 الخطوات:

1. انتقل إلى Google Cloud Console:
   https://console.cloud.google.com/

2. قم بإنشاء مشروع جديد أو اختر مشروع موجود

3. فعّل Google Maps JavaScript API:
   - اذهب إلى "APIs & Services" > "Library"
   - ابحث عن "Maps JavaScript API"
   - اضغط "Enable"

4. أنشئ API Key:
   - اذهب إلى "APIs & Services" > "Credentials"
   - اضغط "Create Credentials" > "API Key"
   - انسخ المفتاح

5. قيّد المفتاح (مهم للأمان):
   - اضغط على المفتاح الجديد
   - في "API restrictions"، اختر:
     * Maps JavaScript API
     * Places API
     * Directions API
     * Geocoding API

6. ضع المفتاح في ZIEN:
   - اذهب إلى Settings > Secrets
   - أضف GOOGLE_MAPS_API_KEY
   - الصق المفتاح

⚠️ ملاحظات مهمة:
- لا تشارك المفتاح مع أحد
- فعّل Billing في Google Cloud (مجاني حتى 200$ شهرياً)
- قيّد المفتاح للأمان

🔗 روابط مفيدة:
- Console: https://console.cloud.google.com/
- التوثيق: https://developers.google.com/maps/documentation

تحياتي،
ZIEN Platform
            `
        });

        return Response.json({ 
            success: true, 
            message: 'تم إرسال التعليمات إلى بريدك الإلكتروني'
        });

    } catch (error) {
        return Response.json({ 
            error: error.message 
        }, { status: 500 });
    }
});