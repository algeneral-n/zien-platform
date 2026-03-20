import { base44 } from "@/api/base44Client";

/**
 * تكامل CRM - إدارة العملاء المحتملين والعلاقات
 */
class CRMIntegration {
  constructor() {
    this.crmType = 'internal'; // internal, hubspot, salesforce
  }

  /**
   * الحصول على العملاء المحتملين النشطين
   */
  async getActiveLeads(userEmail) {
    try {
      // استخدام CRMContact entity الموجود
      const contacts = await base44.entities.CRMContact?.filter(
        { status: 'lead' },
        '-created_date',
        20
      ).catch(() => []);

      return contacts || [];
    } catch (error) {
      console.error('Get leads error:', error);
      return [];
    }
  }

  /**
   * تحليل خط أنابيب المبيعات
   */
  async analyzeSalesPipeline(userEmail, language = 'ar') {
    try {
      const leads = await this.getActiveLeads(userEmail);
      const customers = await base44.entities.CRMContact?.filter(
        { status: 'customer' }
      ).catch(() => []);

      const analysis = await base44.integrations.Core.InvokeLLM({
        prompt: `حلل خط أنابيب المبيعات باللغة ${language === 'ar' ? 'العربية' : 'الإنجليزية'}:

عملاء محتملون: ${leads.length}
عملاء فعليون: ${customers.length}

قدم:
- معدل التحويل
- أهم العملاء المحتملين
- الإيرادات المتوقعة
- توصيات لزيادة المبيعات`,
        response_json_schema: {
          type: 'object',
          properties: {
            conversion_rate: { type: 'number' },
            top_leads: { type: 'array', items: { type: 'string' } },
            projected_revenue: { type: 'number' },
            recommendations: { type: 'array', items: { type: 'string' } }
          }
        }
      });

      return analysis;
    } catch (error) {
      console.error('Pipeline analysis error:', error);
      return null;
    }
  }

  /**
   * إنشاء عميل محتمل جديد
   */
  async createLead(contactData, userEmail) {
    try {
      const user = await base44.auth.me();
      
      const lead = await base44.entities.CRMContact.create({
        company_id: user.company_id || 'default',
        crm_type: 'internal',
        client_name: contactData.name,
        email: contactData.email,
        phone: contactData.phone,
        company_name: contactData.company,
        status: 'lead',
        notes: contactData.notes || ''
      });

      return { success: true, lead };
    } catch (error) {
      console.error('Create lead error:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * تحديث حالة العميل
   */
  async updateContactStatus(contactId, newStatus) {
    try {
      await base44.entities.CRMContact.update(contactId, {
        status: newStatus,
        last_interaction: new Date().toISOString()
      });

      return { success: true };
    } catch (error) {
      console.error('Update status error:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * البحث عن جهة اتصال
   */
  async searchContact(query) {
    try {
      const allContacts = await base44.entities.CRMContact?.list('-created_date', 50).catch(() => []);
      
      const lowerQuery = query.toLowerCase();
      const results = allContacts.filter(c => 
        c.client_name?.toLowerCase().includes(lowerQuery) ||
        c.email?.toLowerCase().includes(lowerQuery) ||
        c.company_name?.toLowerCase().includes(lowerQuery)
      );

      return results.slice(0, 10);
    } catch (error) {
      console.error('Contact search error:', error);
      return [];
    }
  }
}

export default new CRMIntegration();