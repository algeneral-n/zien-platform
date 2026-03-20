import { createClientFromRequest } from 'npm:@base44/sdk@0.8.4';

const API_KEY = "9ccf0525c6734d148e99846452d5b769";

/**
 * Siri Shortcut Integration - تفعيل RARE عبر Siri
 * 
 * المستخدم يمكنه قول "Hey Siri, RARE" وسيتم تنفيذ الأمر
 * يدعم: الأوامر الصوتية، التنقل، التحكم بالسيارة، الاستعلامات
 */

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Authenticate user
    let user: any = null;
    const reqApiKey = req.headers.get("api_key") || req.headers.get("x-api-key");
    if (reqApiKey === API_KEY) {
      user = { id: "flutter-user", email: "api@rare4n.app" };
    } else {
      try { user = await base44.auth.me(); } catch(e) { /* ignore */ }
    }
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { command, voice_input, shortcut_type } = await req.json();

    console.log('📱 Siri Shortcut triggered:', { command, shortcut_type, user: user.email });

    // أنواع Shortcuts المدعومة
    const responses = {
      'activate_rare': {
        speech: 'مرحباً! أنا RARE جاهز لخدمتك',
        action: 'voice_ready',
        success: true
      },
      'navigate_home': {
        speech: 'جاري التوجيه إلى المنزل',
        action: 'navigate',
        destination: 'home',
        success: true
      },
      'navigate_work': {
        speech: 'جاري التوجيه إلى العمل',
        action: 'navigate',
        destination: 'work',
        success: true
      },
      'check_schedule': {
        speech: 'دعني أتحقق من جدولك',
        action: 'calendar',
        success: true
      },
      'play_music': {
        speech: 'سأشغل الموسيقى المناسبة',
        action: 'music',
        success: true
      },
      'open_carplay': {
        speech: 'فتح CarPlay',
        action: 'open_app',
        page: 'CarPlay',
        success: true
      }
    };

    // إذا كان هناك أمر صوتي، عالجه مع RARE Brain
    if (voice_input) {
      // استخدام LLM لتحليل الأمر
      const intent = await base44.integrations.Core.InvokeLLM({
        prompt: `حلل هذا الأمر الصوتي وحدد النية:
"${voice_input}"

رد بـ JSON:`,
        response_json_schema: {
          type: 'object',
          properties: {
            intent: { type: 'string' },
            action: { type: 'string' },
            parameters: { type: 'object', additionalProperties: true },
            speech_response: { type: 'string' }
          }
        }
      });

      return Response.json({
        success: true,
        speech: intent.speech_response,
        action: intent.action,
        parameters: intent.parameters,
        siri_compatible: true
      });
    }

    // رد محدد بناءً على نوع Shortcut
    const response = responses[shortcut_type] || responses['activate_rare'];

    return Response.json({
      ...response,
      timestamp: new Date().toISOString(),
      user_email: user.email,
      siri_compatible: true,
      // بيانات إضافية لـ Siri Shortcuts
      shortcut_output: {
        text: response.speech,
        url: response.page ? `zien://page/${response.page}` : null,
        notification: {
          title: 'RARE AI',
          body: response.speech
        }
      }
    });

  } catch (error) {
    console.error('Siri shortcut error:', error);
    return Response.json({
      success: false,
      error: error.message,
      speech: 'عذراً، حدث خطأ. حاول مرة أخرى'
    }, { status: 500 });
  }
});