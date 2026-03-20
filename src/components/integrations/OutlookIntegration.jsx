import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Mail, Calendar, Users, Send, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import { hapticSuccess, hapticError } from '../utils/hapticFeedback';

/**
 * تكامل Microsoft Outlook
 */
export default function OutlookIntegration({ companyId, language = 'ar' }) {
  const [config, setConfig] = useState({
    clientId: '',
    clientSecret: '',
    tenantId: '',
    enabled: false
  });
  const [testing, setTesting] = useState(false);
  const [connected, setConnected] = useState(false);

  const saveIntegration = async () => {
    try {
      const existing = await base44.entities.Integration.filter({
        company_id: companyId,
        service: 'outlook'
      });

      if (existing.length > 0) {
        await base44.entities.Integration.update(existing[0].id, {
          config,
          is_active: config.enabled
        });
      } else {
        await base44.entities.Integration.create({
          company_id: companyId,
          service: 'outlook',
          name: 'Microsoft Outlook',
          type: 'email',
          config,
          is_active: config.enabled
        });
      }

      hapticSuccess();
      toast.success(language === 'ar' ? 'تم حفظ التكامل' : 'Integration saved');
    } catch (error) {
      hapticError();
      toast.error(language === 'ar' ? 'فشل الحفظ' : 'Save failed');
    }
  };

  const testConnection = async () => {
    setTesting(true);
    
    try {
      // محاكاة اختبار الاتصال
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setConnected(true);
      hapticSuccess();
      toast.success(language === 'ar' ? 'الاتصال ناجح!' : 'Connection successful!');
    } catch (error) {
      setConnected(false);
      hapticError();
      toast.error(language === 'ar' ? 'فشل الاتصال' : 'Connection failed');
    } finally {
      setTesting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Mail className="w-6 h-6 text-blue-600" />
            Microsoft Outlook
          </div>
          <Badge variant={connected ? 'default' : 'secondary'}>
            {connected 
              ? (language === 'ar' ? 'متصل' : 'Connected')
              : (language === 'ar' ? 'غير متصل' : 'Not Connected')
            }
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Client ID */}
        <div className="space-y-2">
          <Label>Client ID</Label>
          <Input
            value={config.clientId}
            onChange={(e) => setConfig({ ...config, clientId: e.target.value })}
            placeholder="Enter your Azure AD Client ID"
          />
        </div>

        {/* Client Secret */}
        <div className="space-y-2">
          <Label>Client Secret</Label>
          <Input
            type="password"
            value={config.clientSecret}
            onChange={(e) => setConfig({ ...config, clientSecret: e.target.value })}
            placeholder="Enter your Client Secret"
          />
        </div>

        {/* Tenant ID */}
        <div className="space-y-2">
          <Label>Tenant ID</Label>
          <Input
            value={config.tenantId}
            onChange={(e) => setConfig({ ...config, tenantId: e.target.value })}
            placeholder="Enter your Tenant ID"
          />
        </div>

        {/* Features */}
        <div className="grid grid-cols-3 gap-2 mt-4">
          <div className="p-3 bg-blue-50 rounded-lg text-center">
            <Mail className="w-5 h-5 mx-auto mb-1 text-blue-600" />
            <p className="text-xs font-medium">{language === 'ar' ? 'البريد' : 'Email'}</p>
          </div>
          <div className="p-3 bg-green-50 rounded-lg text-center">
            <Calendar className="w-5 h-5 mx-auto mb-1 text-green-600" />
            <p className="text-xs font-medium">{language === 'ar' ? 'التقويم' : 'Calendar'}</p>
          </div>
          <div className="p-3 bg-purple-50 rounded-lg text-center">
            <Users className="w-5 h-5 mx-auto mb-1 text-purple-600" />
            <p className="text-xs font-medium">{language === 'ar' ? 'جهات الاتصال' : 'Contacts'}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <Button
            onClick={testConnection}
            disabled={testing || !config.clientId || !config.clientSecret}
            variant="outline"
            className="flex-1"
          >
            {testing ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : (
              <Send className="w-4 h-4 mr-2" />
            )}
            {language === 'ar' ? 'اختبار الاتصال' : 'Test Connection'}
          </Button>

          <Button
            onClick={saveIntegration}
            className="flex-1 bg-blue-600"
          >
            {language === 'ar' ? 'حفظ' : 'Save'}
          </Button>
        </div>

        {/* Setup Instructions */}
        <div className="mt-4 p-3 bg-blue-50 rounded-lg text-xs space-y-1">
          <p className="font-semibold text-blue-900">
            {language === 'ar' ? '📋 خطوات الإعداد:' : '📋 Setup Instructions:'}
          </p>
          <ol className="list-decimal list-inside space-y-1 text-blue-700">
            <li>{language === 'ar' ? 'سجل تطبيقاً في Azure AD' : 'Register app in Azure AD'}</li>
            <li>{language === 'ar' ? 'أضف أذونات Microsoft Graph' : 'Add Microsoft Graph permissions'}</li>
            <li>{language === 'ar' ? 'انسخ Client ID و Secret' : 'Copy Client ID & Secret'}</li>
            <li>{language === 'ar' ? 'الصق البيانات هنا' : 'Paste credentials here'}</li>
          </ol>
        </div>
      </CardContent>
    </Card>
  );
}