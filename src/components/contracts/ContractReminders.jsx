import React, { useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";

export default function ContractReminders() {
  useEffect(() => {
    checkReminders();
    const interval = setInterval(checkReminders, 60000 * 60); // Check every hour
    return () => clearInterval(interval);
  }, []);

  const checkReminders = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const reminders = await base44.entities.ContractReminder.filter({
        reminder_date: today,
        status: 'pending',
        notification_sent: false
      });

      for (const reminder of reminders) {
        const contract = await base44.entities.Contract.filter({ id: reminder.contract_id });
        if (contract.length > 0) {
          const c = contract[0];
          
          let message = '';
          if (reminder.reminder_type === 'expiry') {
            message = `⏰ العقد "${c.title}" سينتهي قريباً في ${new Date(c.end_date).toLocaleDateString('ar-SA')}`;
          } else if (reminder.reminder_type === 'renewal') {
            message = `🔄 حان وقت تجديد العقد "${c.title}"`;
          }

          toast.warning(message, {
            duration: 10000,
            action: {
              label: 'عرض',
              onClick: () => window.location.href = '/Contracts'
            }
          });

          // Send email notification
          try {
            await base44.integrations.Core.SendEmail({
              to: c.client_email || (await base44.auth.me()).email,
              subject: `تذكير: ${c.title}`,
              body: message
            });
          } catch (e) {
            console.log('Email failed');
          }

          // Mark as sent
          await base44.entities.ContractReminder.update(reminder.id, {
            status: 'sent',
            notification_sent: true
          });
        }
      }
    } catch (error) {
      console.error('Reminder check error:', error);
    }
  };

  return null;
}