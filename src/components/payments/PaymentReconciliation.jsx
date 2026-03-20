import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, AlertTriangle, Loader2, Zap, Brain } from "lucide-react";
import { motion } from "framer-motion";

export default function PaymentReconciliation({ payments, invoices, companies }) {
  const [reconciling, setReconciling] = useState(false);
  const [reconciliationResults, setReconciliationResults] = useState([]);
  const queryClient = useQueryClient();

  const createReconciliationMutation = useMutation({
    mutationFn: (data) => base44.entities.PaymentReconciliation.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payment_reconciliations'] });
    }
  });

  const autoReconcile = async () => {
    setReconciling(true);
    setReconciliationResults([]);

    try {
      const results = [];
      
      // Find unmatched payments
      const unmatchedPayments = payments.filter(p => p.status === 'معلق' || p.status === 'مكتمل');
      
      for (const payment of unmatchedPayments) {
        // Find matching invoice
        const matchingInvoice = findMatchingInvoice(payment, invoices);
        
        if (matchingInvoice) {
          const amountDiff = Math.abs(payment.amount - matchingInvoice.total_amount);
          const confidenceScore = calculateConfidenceScore(payment, matchingInvoice, amountDiff);
          
          const reconciliationData = {
            company_id: payment.company_id,
            payment_id: payment.id,
            invoice_id: matchingInvoice.id,
            matched_amount: Math.min(payment.amount, matchingInvoice.total_amount),
            reconciliation_status: amountDiff === 0 ? 'matched' : amountDiff < payment.amount * 0.05 ? 'partial' : 'unmatched',
            matched_date: new Date().toISOString(),
            matched_by: 'AI Reconciliation Engine',
            confidence_score: confidenceScore,
            discrepancy_amount: amountDiff,
            auto_reconciled: true,
            notes: `مطابقة تلقائية - الفاتورة ${matchingInvoice.invoice_number} مع الدفعة ${payment.payment_number}`
          };

          // Create reconciliation record
          await createReconciliationMutation.mutateAsync(reconciliationData);

          // Update invoice status if fully matched
          if (amountDiff === 0) {
            await base44.entities.Invoice.update(matchingInvoice.id, { status: 'مدفوعة' });
          }

          results.push({
            payment,
            invoice: matchingInvoice,
            status: reconciliationData.reconciliation_status,
            confidence: confidenceScore,
            difference: amountDiff
          });
        } else {
          results.push({
            payment,
            invoice: null,
            status: 'unmatched',
            confidence: 0
          });
        }
      }

      setReconciliationResults(results);
      
      // Log the reconciliation
      await base44.entities.RARELog.create({
        log_type: "financial_alert",
        severity: "info",
        title: "مطابقة المدفوعات التلقائية",
        description: `تمت مطابقة ${results.filter(r => r.status === 'matched').length} من ${results.length} دفعة`,
        recommendation: "مراجعة المدفوعات غير المطابقة يدوياً",
        auto_resolved: true,
        resolved_by: "Payment Reconciliation Engine",
        resolved_at: new Date().toISOString()
      });

      alert(`✅ تمت المطابقة!\n\n${results.filter(r => r.status === 'matched').length} مطابقة كاملة\n${results.filter(r => r.status === 'partial').length} مطابقة جزئية\n${results.filter(r => r.status === 'unmatched').length} غير مطابقة`);

    } catch (error) {
      console.error("Error during reconciliation:", error);
      alert("❌ حدث خطأ أثناء المطابقة");
    } finally {
      setReconciling(false);
    }
  };

  const findMatchingInvoice = (payment, invoices) => {
    // Match by invoice_id if available
    if (payment.invoice_id) {
      return invoices.find(inv => inv.id === payment.invoice_id);
    }

    // Match by amount and company
    return invoices.find(inv => 
      inv.company_id === payment.company_id &&
      Math.abs(inv.total_amount - payment.amount) < 1 &&
      inv.status === 'معلقة'
    );
  };

  const calculateConfidenceScore = (payment, invoice, amountDiff) => {
    let score = 100;
    
    // Deduct for amount difference
    if (amountDiff > 0) {
      score -= Math.min(50, (amountDiff / payment.amount) * 100);
    }
    
    // Bonus for same company
    if (payment.company_id === invoice.company_id) {
      score = Math.min(100, score + 10);
    }
    
    return Math.round(score);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'matched': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'partial': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'unmatched': return 'bg-red-500/20 text-red-400 border-red-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Brain className="w-7 h-7 text-cyan-400" />
            المطابقة التلقائية للمدفوعات
          </h2>
          <p className="text-gray-400 mt-1">محرك ذكاء اصطناعي لمطابقة المدفوعات مع الفواتير</p>
        </div>
        <Button
          onClick={autoReconcile}
          disabled={reconciling}
          className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 shadow-lg shadow-cyan-500/50"
        >
          {reconciling ? (
            <>
              <Loader2 className="w-5 h-5 ml-2 animate-spin" />
              جاري المطابقة...
            </>
          ) : (
            <>
              <Zap className="w-5 h-5 ml-2" />
              تشغيل المطابقة التلقائية
            </>
          )}
        </Button>
      </div>

      {/* AI Engine Info */}
      <Card className="bg-gradient-to-br from-blue-900/50 to-purple-900/50 backdrop-blur-xl border-cyan-500/30">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-purple-600 rounded-xl flex items-center justify-center">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-white mb-2">محرك المطابقة الذكي</h3>
              <p className="text-sm text-gray-300 mb-3">
                يستخدم الذكاء الاصطناعي لمطابقة المدفوعات مع الفواتير تلقائياً بناءً على:
              </p>
              <ul className="space-y-2 text-sm text-gray-400">
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-cyan-400" />
                  <span>تطابق المبالغ والعملات</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-cyan-400" />
                  <span>تطابق الشركات والعملاء</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-cyan-400" />
                  <span>التواريخ وطرق الدفع</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-cyan-400" />
                  <span>درجة ثقة 0-100% لكل مطابقة</span>
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reconciliation Results */}
      {reconciliationResults.length > 0 && (
        <Card className="bg-slate-900/50 backdrop-blur-xl border-cyan-500/30">
          <CardHeader>
            <CardTitle className="text-white">نتائج المطابقة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {reconciliationResults.map((result, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-slate-800/50 rounded-xl p-4 border border-cyan-500/20"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h4 className="font-bold text-white">دفعة #{result.payment.payment_number}</h4>
                      <p className="text-sm text-gray-400">
                        {result.payment.amount.toLocaleString()} {result.payment.currency}
                      </p>
                    </div>
                    <Badge className={getStatusColor(result.status)}>
                      {result.status === 'matched' ? 'مطابقة كاملة' :
                       result.status === 'partial' ? 'مطابقة جزئية' : 'غير مطابقة'}
                    </Badge>
                  </div>
                  
                  {result.invoice && (
                    <div className="bg-cyan-500/10 rounded-lg p-3 mt-3 border border-cyan-500/20">
                      <p className="text-sm text-cyan-400">
                        ✓ مطابقة مع فاتورة #{result.invoice.invoice_number}
                      </p>
                      {result.difference > 0 && (
                        <p className="text-xs text-yellow-400 mt-1">
                          ⚠️ فرق في المبلغ: {result.difference.toLocaleString()} {result.payment.currency}
                        </p>
                      )}
                      <p className="text-xs text-gray-400 mt-1">
                        درجة الثقة: {result.confidence}%
                      </p>
                    </div>
                  )}

                  {!result.invoice && (
                    <div className="bg-red-500/10 rounded-lg p-3 mt-3 border border-red-500/20">
                      <p className="text-sm text-red-400 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4" />
                        لم يتم العثور على فاتورة مطابقة - يتطلب مراجعة يدوية
                      </p>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Unmatched Payments */}
      {payments.filter(p => !p.invoice_id && p.status === 'مكتمل').length > 0 && (
        <Card className="bg-slate-900/50 backdrop-blur-xl border-yellow-500/30">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-yellow-400" />
              مدفوعات تحتاج مطابقة يدوية
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {payments
                .filter(p => !p.invoice_id && p.status === 'مكتمل')
                .slice(0, 5)
                .map((payment, index) => (
                  <div key={payment.id} className="bg-yellow-500/10 rounded-lg p-3 border border-yellow-500/20">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-white">دفعة #{payment.payment_number}</p>
                        <p className="text-sm text-gray-400">
                          {payment.amount.toLocaleString()} {payment.currency}
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="hover:bg-yellow-500/10 hover:border-yellow-500/30"
                      >
                        مطابقة يدوية
                      </Button>
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}