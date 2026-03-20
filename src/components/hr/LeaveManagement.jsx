import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, CheckCircle, XCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function LeaveManagement({ companyId, employees }) {
  const queryClient = useQueryClient();

  const { data: leaveRequests } = useQuery({
    queryKey: ['leave_requests', companyId],
    queryFn: () => base44.entities.LeaveRequest.filter({ company_id: companyId }, '-created_date'),
    initialData: []
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.LeaveRequest.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave_requests'] });
    }
  });

  const handleApprove = async (request) => {
    await updateMutation.mutateAsync({
      id: request.id,
      data: {
        ...request,
        status: "موافق عليه",
        approved_at: new Date().toISOString()
      }
    });
  };

  const handleReject = async (request) => {
    const reason = prompt("سبب الرفض:");
    if (reason) {
      await updateMutation.mutateAsync({
        id: request.id,
        data: {
          ...request,
          status: "مرفوض",
          rejection_reason: reason
        }
      });
    }
  };

  return (
    <Card className="bg-white/80 backdrop-blur-xl border-purple-100 shadow-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="w-6 h-6 text-orange-600" />
          إدارة الإجازات
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <AnimatePresence>
            {leaveRequests.map((request, index) => (
              <motion.div
                key={request.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="p-4 bg-white rounded-xl border-2 border-gray-200 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-bold text-lg">{request.employee_name}</p>
                    <p className="text-sm text-gray-600">{request.leave_type}</p>
                  </div>
                  <Badge className={
                    request.status === "موافق عليه" ? "bg-green-100 text-green-700" :
                    request.status === "مرفوض" ? "bg-red-100 text-red-700" :
                    "bg-yellow-100 text-yellow-700"
                  }>
                    {request.status}
                  </Badge>
                </div>
                <div className="text-sm text-gray-600 mb-3">
                  <p>من: {request.start_date} - إلى: {request.end_date}</p>
                  <p>المدة: {request.days_count} يوم</p>
                  <p className="mt-2">{request.reason}</p>
                </div>
                {request.status === "معلق" && (
                  <div className="flex gap-2 pt-3 border-t">
                    <Button
                      size="sm"
                      onClick={() => handleApprove(request)}
                      className="flex-1 bg-green-500 hover:bg-green-600"
                    >
                      <CheckCircle className="w-4 h-4 ml-1" />
                      موافقة
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleReject(request)}
                      className="flex-1 hover:bg-red-50 hover:text-red-600"
                    >
                      <XCircle className="w-4 h-4 ml-1" />
                      رفض
                    </Button>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </CardContent>
    </Card>
  );
}