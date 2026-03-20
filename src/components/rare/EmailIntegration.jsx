import { base44 } from "@/api/base44Client";

/**
 * تكامل البريد الإلكتروني - قراءة وإنشاء رسائل
 */
class EmailIntegration {
  constructor() {
    this.emailCache = [];
    this.cacheExpiry = 5 * 60 * 1000; // 5 دقائق
  }

  /**
   * قراءة الرسائل الأخيرة
   */
  async getRecentEmails(userEmail, maxResults = 10) {
    try {
      // استخدام Google OAuth API
      const user = await base44.auth.me();
      const accessToken = await base44.asServiceRole.sso.getAccessToken(user.id);

      const response = await fetch(
        `https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=${maxResults}`,
        {
          headers: { 'Authorization': `Bearer ${accessToken}` }
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch emails');
      }

      const data = await response.json();
      const messages = data.messages || [];

      // جلب تفاصيل الرسائل
      const emailDetails = await Promise.all(
        messages.slice(0, 5).map(async msg => {
          const detailResponse = await fetch(
            `https://gmail.googleapis.com/gmail/v1/users/me/messages/${msg.id}`,
            {
              headers: { 'Authorization': `Bearer ${accessToken}` }
            }
          );
          return detailResponse.json();
        })
      );

      return emailDetails.map(email => ({
        id: email.id,
        subject: this.getHeader(email, 'Subject'),
        from: this.getHeader(email, 'From'),
        date: this.getHeader(email, 'Date'),
        snippet: email.snippet,
        unread: email.labelIds?.includes('UNREAD')
      }));

    } catch (error) {
      console.error('Get emails error:', error);
      return [];
    }
  }

  /**
   * إرسال بريد إلكتروني
   */
  async sendEmail(to, subject, body, userEmail) {
    try {
      const emailContent = [
        `To: ${to}`,
        `Subject: ${subject}`,
        '',
        body
      ].join('\r\n');

      const encodedEmail = btoa(unescape(encodeURIComponent(emailContent)))
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');

      const user = await base44.auth.me();
      const accessToken = await base44.asServiceRole.sso.getAccessToken(user.id);

      const response = await fetch(
        'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ raw: encodedEmail })
        }
      );

      if (!response.ok) {
        throw new Error('Failed to send email');
      }

      return { success: true, message: 'Email sent successfully' };

    } catch (error) {
      console.error('Send email error:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * البحث في الرسائل
   */
  async searchEmails(query, userEmail) {
    try {
      const user = await base44.auth.me();
      const accessToken = await base44.asServiceRole.sso.getAccessToken(user.id);

      const response = await fetch(
        `https://gmail.googleapis.com/gmail/v1/users/me/messages?q=${encodeURIComponent(query)}&maxResults=10`,
        {
          headers: { 'Authorization': `Bearer ${accessToken}` }
        }
      );

      const data = await response.json();
      return data.messages || [];

    } catch (error) {
      console.error('Email search error:', error);
      return [];
    }
  }

  /**
   * تحليل الرسائل المهمة
   */
  async analyzeImportantEmails(userEmail, language = 'ar') {
    try {
      const emails = await this.getRecentEmails(userEmail, 20);
      const unreadEmails = emails.filter(e => e.unread);

      if (unreadEmails.length === 0) {
        return {
          summary: language === 'ar' ? 'لا توجد رسائل جديدة' : 'No new emails',
          count: 0
        };
      }

      const analysis = await base44.integrations.Core.InvokeLLM({
        prompt: `حلل هذه الرسائل غير المقروءة واستخرج الأهم:

${unreadEmails.map(e => `من: ${e.from}\nالموضوع: ${e.subject}\nالمحتوى: ${e.snippet}`).join('\n\n')}

قدم ملخصاً باللغة ${language === 'ar' ? 'العربية' : 'الإنجليزية'}:
- عدد الرسائل غير المقروءة
- أهم 3 رسائل تحتاج انتباه فوري
- ملخص سريع لكل رسالة مهمة`,
        response_json_schema: {
          type: 'object',
          properties: {
            total_unread: { type: 'number' },
            important_emails: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  from: { type: 'string' },
                  subject: { type: 'string' },
                  summary: { type: 'string' },
                  urgency: { type: 'string' },
                  suggested_action: { type: 'string' }
                }
              }
            },
            overall_summary: { type: 'string' }
          }
        }
      });

      return analysis;

    } catch (error) {
      console.error('Email analysis error:', error);
      return { summary: 'حدث خطأ في التحليل', count: 0 };
    }
  }

  getHeader(email, headerName) {
    const header = email.payload?.headers?.find(h => h.name === headerName);
    return header?.value || '';
  }
}

export default new EmailIntegration();