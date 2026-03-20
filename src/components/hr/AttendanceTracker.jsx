import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, CheckCircle, XCircle, Calendar } from "lucide-react";
import { motion } from "framer-motion";

export default function AttendanceTracker({ companyId, employees }) {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const queryClient = useQueryClient();

  const { data: attendance } = useQuery({
    queryKey: ['attendance', companyId, selectedDate],
    queryFn: () => base44.entities.Attendance.filter({ 
      company_id: companyId,
      date: selectedDate 
    }),
    initialData: []
  });

  const markAttendanceMutation = useMutation({
    mutationFn: (data) => base44.entities.Attendance.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
    }
  });

  const handleMarkAttendance = async (employee, status) => {
    const now = new Date();
    await markAttendanceMutation.mutateAsync({
      company_id: companyId,
      employee_id: employee.id,
      employee_name: employee.full_name,
      date: selectedDate,
      check_in: status === "حاضر" ? now.toTimeString().split(' ')[0] : null,
      status: status,
      work_hours: status === "حاضر" ? 8 : 0
    });
  };

  return (
    <Card className="bg-white/80 backdrop-blur-xl border-purple-100 shadow-2xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-6 h-6 text-purple-600" />
            تتبع الحضور والغياب
          </CardTitle>
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-gray-600" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="border rounded-lg px-3 py-2"
            />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {employees.map((employee, index) => {
            const empAttendance = attendance.find(a => a.employee_id === employee.id);
            
            return (
              <motion.div
                key={employee.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="p-4 bg-white rounded-xl border-2 border-gray-200 hover:border-purple-300 transition-all"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                      {employee.full_name?.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold">{employee.full_name}</p>
                      <p className="text-sm text-gray-600">{employee.position}</p>
                    </div>
                  </div>
                  {empAttendance ? (
                    <Badge className={
                      empAttendance.status === "حاضر" ? "bg-green-100 text-green-700" :
                      empAttendance.status === "متأخر" ? "bg-yellow-100 text-yellow-700" :
                      empAttendance.status === "غائب" ? "bg-red-100 text-red-700" :
                      "bg-blue-100 text-blue-700"
                    }>
                      {empAttendance.status}
                    </Badge>
                  ) : (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleMarkAttendance(employee, "حاضر")}
                        className="bg-green-500 hover:bg-green-600"
                      >
                        <CheckCircle className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleMarkAttendance(employee, "غائب")}
                        className="hover:bg-red-50 hover:text-red-600"
                      >
                        <XCircle className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}