import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RefreshCw, CheckCircle, XCircle, Clock } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function ContractRenewalWorkflow({ contract }) {
  const [renewal, setRenewal] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUser();
    loadRenewal();
  }, [contract.id]);

  const loadUser = async () => {
    const userData = await base44.auth.me();
    setUser(userData);
  };

  const loadRenewal = async () => {
    try {
      const renewals = await base44.entities.ContractRenewal.filter(
        { contract_id: contract.id, status: 'pending' }
      );
      if (renewals.length > 0) setRenewal(renewals[0]);
    } catch (error) {
      console.error('Error loading renewal:', error);
    }
  };

  const initiateRenewal = async () => {
    try {
      const newRenewal = await base44.entities.ContractRenewal.create({
        contract_id: contract.id,
        renewal_type: contract.auto_renew ? 'automatic' : 'manual',
        approval_required: contract.contract_value > 10000,
        renewal_terms: {
          new_value: contract.contract_value,
          new_end_date: new Date(new Date(contract.end_date).setFullYear(new Date(contract.end_date).getFullYear() + 1)).toISOString().split('T')[0]
        }
      });
      
      setRenewal(newRenewal);
      toast.success('تم بدء عملية التجديد');
    } catch (error) {
      toast.error('فشل بدء التجديد');
    }
  };

  const approveRenewal = async () => {
    try {
      // Create new contract
      const newContract = await base44.entities.Contract.create({
        ...contract,
        contract_number: contract.contract_number + '-R',
        status: 'نشط',
        start_date: contract.end_date,
        end_date: renewal.renewal_terms.new_end_date,
        contract_value: renewal.renewal_terms.new_value
      });

      // Update renewal
      await base44.entities.ContractRenewal.update(renewal.id, {
        status: 'approved',
        approved_by: user.email,
        new_contract_id: newContract.id
      });

      // Update old contract
      await base44.entities.Contract.update(contract.id, {
        status: 'منتهي'
      });

      toast.success('تم تجديد العقد بنجاح');
      window.location.reload();
    } catch (error) {
      toast.error('فشل التجديد');
    }
  };

  const rejectRenewal = async () => {
    await base44.entities.ContractRenewal.update(renewal.id, {
      status: 'rejected',
      approved_by: user.email
    });
    setRenewal(null);
    toast.info('تم رفض التجديد');
  };

  return (
    <Card className="border-2 border-blue-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <RefreshCw className="w-5 h-5 text-blue-600" />
          إدارة التجديد
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!renewal ? (
          <Button onClick={initiateRenewal} className="w-full">
            <RefreshCw className="w-4 h-4 ml-2" />
            بدء عملية التجديد
          </Button>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            <div className="flex items-center justify-between">
              <Badge className={
                renewal.status === 'pending' ? 'bg-orange-100 text-orange-700' :
                renewal.status === 'approved' ? 'bg-green-100 text-green-700' :
                'bg-red-100 text-red-700'
              }>
                {renewal.status}
              </Badge>
              {renewal.approval_required && (
                <Badge variant="outline">يتطلب موافقة</Badge>
              )}
            </div>
            
            <div className="bg-blue-50 p-3 rounded-lg text-sm">
              <p>تاريخ الانتهاء الجديد: {renewal.renewal_terms?.new_end_date}</p>
              <p>القيمة الجديدة: {renewal.renewal_terms?.new_value} {contract.currency}</p>
            </div>

            {user?.role === 'admin' && renewal.status === 'pending' && (
              <div className="flex gap-2">
                <Button onClick={approveRenewal} className="flex-1 bg-green-600">
                  <CheckCircle className="w-4 h-4 ml-1" />
                  موافقة
                </Button>
                <Button onClick={rejectRenewal} variant="outline" className="flex-1">
                  <XCircle className="w-4 h-4 ml-1" />
                  رفض
                </Button>
              </div>
            )}
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}