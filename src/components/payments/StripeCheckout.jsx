import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { CreditCard, Lock, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

export default function StripeCheckout({ isOpen, onClose, plan, amount, companyId, addons = [] }) {
  const [loading, setLoading] = useState(false);
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");

  const handleCheckout = async () => {
    setLoading(true);
    try {
      const response = await base44.functions.invoke('stripeSubscription', {
        action: 'create_subscription',
        data: {
          plan,
          billing_cycle: 'monthly',
          addons,
          company_id: companyId
        }
      });

      if (response.data.success) {
        toast.success('تم تفعيل الاشتراك بنجاح');
        onClose();
      } else {
        toast.error('فشل الدفع');
      }
    } catch (error) {
      toast.error('حدث خطأ في عملية الدفع');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Lock className="w-5 h-5 text-green-600" />
            دفع آمن
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Plan Summary */}
          <Card className="border-2 border-[#00B4D8]">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">الخطة المختارة</p>
                  <h3 className="text-xl font-bold text-gray-900">{plan}</h3>
                </div>
                <div className="text-left">
                  <p className="text-2xl font-bold text-[#00B4D8]">{amount} AED</p>
                  <p className="text-xs text-gray-600">شهرياً</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Form */}
          <div className="space-y-3">
            <div>
              <label className="text-sm font-semibold text-gray-700 mb-1 block">
                رقم البطاقة
              </label>
              <div className="relative">
                <CreditCard className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  type="text"
                  placeholder="1234 5678 9012 3456"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="pr-12"
                  maxLength={19}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-1 block">
                  تاريخ الانتهاء
                </label>
                <Input
                  type="text"
                  placeholder="MM/YY"
                  value={expiry}
                  onChange={(e) => setExpiry(e.target.value)}
                  maxLength={5}
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-1 block">
                  CVC
                </label>
                <Input
                  type="text"
                  placeholder="123"
                  value={cvc}
                  onChange={(e) => setCvc(e.target.value)}
                  maxLength={3}
                />
              </div>
            </div>
          </div>

          {/* Security Badge */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-green-600" />
              <p className="text-xs text-green-800">
                معلوماتك محمية بتشفير SSL 256-bit
              </p>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            onClick={handleCheckout}
            disabled={loading || !cardNumber || !expiry || !cvc}
            className="w-full bg-gradient-to-r from-[#00B4D8] to-[#0077B6]"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                جاري المعالجة...
              </>
            ) : (
              <>
                <Lock className="w-4 h-4 ml-2" />
                تأكيد الدفع - {amount} AED
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}