import { base44 } from "@/api/base44Client";

/**
 * Command Executor - نظام تنفيذ الأوامر التلقائي
 * يقوم بتفسير وتنفيذ الأوامر من RARE AI
 */

export const executeCommand = async (command, data = {}, context = {}) => {
  console.log(`[CommandExecutor] Executing: ${command}`, data);

  try {
    switch (command) {
      case "send_bulk_reminder":
        return await sendBulkReminder(data);
      
      case "view_overdue_invoices":
        return viewOverdueInvoices(data);
      
      case "prepare_renewals":
        return await prepareContractRenewals(data);
      
      case "send_renewal_notices":
        return await sendRenewalNotices(data);
      
      case "send_friendly_reminder":
        return await sendFriendlyReminder(data);
      
      case "view_revenue_report":
        return viewRevenueReport(data);
      
      case "send_service_offer":
        return await sendServiceOffer(data);
      
      case "auto_match_payments":
        return await autoMatchPayments(data);
      
      case "create_invoice_ai":
        return createInvoiceAI(data);
      
      case "send_bulk_reminders":
        return await sendBulkRemindersAll();
      
      case "generate_financial_report":
        return generateFinancialReport();
      
      case "review_expiring_contracts":
        return reviewExpiringContracts();
      
      case "analyze_clients":
        return analyzeClients();
      
      case "auto_reconcile_payments":
        return await autoReconcilePayments();

      default:
        return {
          success: false,
          message: `أمر غير معروف: ${command}`
        };
    }
  } catch (error) {
    console.error(`[CommandExecutor] Error executing ${command}:`, error);
    return {
      success: false,
      message: `حدث خطأ أثناء تنفيذ الأمر: ${error.message}`
    };
  }
};

// ========== Command Implementations ==========

async function sendBulkReminder(data) {
  const { invoices } = data;
  
  let sentCount = 0;
  for (const invoice of invoices) {
    if (invoice.client_email) {
      try {
        await base44.integrations.Core.SendEmail({
          to: invoice.client_email,
          subject: `تذكير: فاتورة رقم ${invoice.invoice_number} متأخرة`,
          body: `عزيزي ${invoice.client_name},\n\nنود تذكيركم بأن الفاتورة رقم ${invoice.invoice_number} بمبلغ ${invoice.total_amount} ${invoice.currency} متأخرة.\n\nيرجى سداد المبلغ في أقرب وقت ممكن.\n\nشكراً لتعاونكم.`
        });
        
        await base44.entities.EmailLog.create({
          company_id: invoice.company_id,
          invoice_id: invoice.id,
          recipient_email: invoice.client_email,
          subject: `تذكير: فاتورة رقم ${invoice.invoice_number} متأخرة`,
          body: "تذكير بالدفع",
          status: "sent",
          sent_at: new Date().toISOString()
        });
        
        sentCount++;
      } catch (error) {
        console.error(`Failed to send email for invoice ${invoice.id}:`, error);
      }
    }
  }
  
  return {
    success: true,
    message: `✅ تم إرسال ${sentCount} تذكير بنجاح من أصل ${invoices.length} فاتورة`,
    data: { sent: sentCount, total: invoices.length }
  };
}

function viewOverdueInvoices(data) {
  const { invoices } = data;
  
  return {
    success: true,
    message: `📋 عرض ${invoices.length} فاتورة متأخرة`,
    action: "navigate",
    url: "/Invoices?filter=overdue",
    data: invoices
  };
}

async function prepareContractRenewals(data) {
  const { contracts } = data;
  
  let createdCount = 0;
  for (const contract of contracts) {
    try {
      await base44.entities.Contract.create({
        company_id: contract.company_id,
        contract_number: `${contract.contract_number}-RENEWAL`,
        title: `تجديد: ${contract.title}`,
        client_name: contract.client_name,
        client_email: contract.client_email,
        start_date: contract.end_date,
        contract_value: contract.contract_value,
        currency: contract.currency,
        status: "مسودة",
        notes: `تجديد للعقد ${contract.contract_number}`
      });
      createdCount++;
    } catch (error) {
      console.error(`Failed to create renewal for contract ${contract.id}:`, error);
    }
  }
  
  return {
    success: true,
    message: `✅ تم إعداد ${createdCount} مسودة عقد تجديد`,
    data: { created: createdCount, total: contracts.length }
  };
}

async function sendRenewalNotices(data) {
  const { contracts } = data;
  
  let sentCount = 0;
  for (const contract of contracts) {
    if (contract.client_email) {
      try {
        await base44.integrations.Core.SendEmail({
          to: contract.client_email,
          subject: `إشعار تجديد العقد رقم ${contract.contract_number}`,
          body: `عزيزي ${contract.client_name},\n\nنود إعلامكم بأن العقد رقم ${contract.contract_number} قارب على الانتهاء.\n\nيرجى التواصل معنا لمناقشة تجديد العقد.\n\nشكراً لثقتكم.`
        });
        sentCount++;
      } catch (error) {
        console.error(`Failed to send renewal notice for contract ${contract.id}:`, error);
      }
    }
  }
  
  return {
    success: true,
    message: `✅ تم إرسال ${sentCount} إشعار تجديد`,
    data: { sent: sentCount, total: contracts.length }
  };
}

async function sendFriendlyReminder(data) {
  const { invoices } = data;
  
  let sentCount = 0;
  for (const invoice of invoices) {
    if (invoice.client_email) {
      try {
        await base44.integrations.Core.SendEmail({
          to: invoice.client_email,
          subject: `تذكير ودي: فاتورة رقم ${invoice.invoice_number}`,
          body: `عزيزي ${invoice.client_name},\n\nنود تذكيركم بشكل ودي بأن الفاتورة رقم ${invoice.invoice_number} بمبلغ ${invoice.total_amount} ${invoice.currency} تستحق قريباً.\n\nنقدر تعاونكم المستمر.\n\nمع أطيب التحيات.`
        });
        sentCount++;
      } catch (error) {
        console.error(`Failed to send friendly reminder for invoice ${invoice.id}:`, error);
      }
    }
  }
  
  return {
    success: true,
    message: `✅ تم إرسال ${sentCount} تذكير ودي`,
    data: { sent: sentCount, total: invoices.length }
  };
}

function viewRevenueReport(data) {
  const { invoices } = data;
  
  return {
    success: true,
    message: `📊 عرض تقرير إيرادات لـ ${invoices.length} فاتورة`,
    action: "navigate",
    url: "/Reports?type=revenue",
    data: invoices
  };
}

async function sendServiceOffer(data) {
  const { companies } = data;
  
  let sentCount = 0;
  for (const company of companies) {
    if (company.email) {
      try {
        await base44.integrations.Core.SendEmail({
          to: company.email,
          subject: `عرض خدمات خاص من منصة زين`,
          body: `عزيزي ${company.name},\n\nلاحظنا عدم وجود نشاط حديث معكم ونود تقديم عرض خاص على خدماتنا.\n\nيرجى التواصل معنا لمزيد من التفاصيل.\n\nنتطلع للعمل معكم مجدداً.`
        });
        sentCount++;
      } catch (error) {
        console.error(`Failed to send service offer to company ${company.id}:`, error);
      }
    }
  }
  
  return {
    success: true,
    message: `✅ تم إرسال ${sentCount} عرض خدمات`,
    data: { sent: sentCount, total: companies.length }
  };
}

async function autoMatchPayments(data) {
  const { payments } = data;
  
  const invoices = await base44.entities.Invoice.filter({ status: "معلقة" });
  
  let matchedCount = 0;
  for (const payment of payments) {
    const matchingInvoice = invoices.find(inv => 
      inv.company_id === payment.company_id &&
      Math.abs(inv.total_amount - payment.amount) < 1
    );
    
    if (matchingInvoice) {
      try {
        await base44.entities.Payment.update(payment.id, {
          invoice_id: matchingInvoice.id
        });
        
        await base44.entities.Invoice.update(matchingInvoice.id, {
          status: "مدفوعة"
        });
        
        matchedCount++;
      } catch (error) {
        console.error(`Failed to match payment ${payment.id}:`, error);
      }
    }
  }
  
  return {
    success: true,
    message: `✅ تم مطابقة ${matchedCount} دفعة من أصل ${payments.length}`,
    data: { matched: matchedCount, total: payments.length }
  };
}

function createInvoiceAI(data) {
  return {
    success: true,
    message: "🤖 فتح معالج إنشاء الفاتورة بالذكاء الاصطناعي",
    action: "navigate",
    url: "/Invoices?action=create_ai"
  };
}

async function sendBulkRemindersAll() {
  const overdueInvoices = await base44.entities.Invoice.filter({ status: "متأخرة" });
  return await sendBulkReminder({ invoices: overdueInvoices });
}

function generateFinancialReport() {
  return {
    success: true,
    message: "📊 توليد تقرير مالي شامل...",
    action: "navigate",
    url: "/Reports?type=financial"
  };
}

function reviewExpiringContracts() {
  return {
    success: true,
    message: "📋 عرض العقود القريبة من الانتهاء",
    action: "navigate",
    url: "/Contracts?filter=expiring"
  };
}

function analyzeClients() {
  return {
    success: true,
    message: "📈 تحليل أداء العملاء...",
    action: "navigate",
    url: "/CRM?view=analytics"
  };
}

async function autoReconcilePayments() {
  const unmatchedPayments = await base44.entities.Payment.list();
  const unmatched = unmatchedPayments.filter(p => !p.invoice_id && p.status === "مكتمل");
  return await autoMatchPayments({ payments: unmatched });
}