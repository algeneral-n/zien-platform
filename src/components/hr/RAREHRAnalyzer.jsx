import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Star, TrendingUp, Users } from "lucide-react";
import { motion } from "framer-motion";

export default function RAREHRAnalyzer({ employee }) {
  const [insights, setInsights] = useState([]);

  useEffect(() => {
    if (employee) {
      analyzeEmployee(employee);
    }
  }, [employee]);

  const analyzeEmployee = (emp) => {
    const out = [];

    if ((emp.tasks_completed || 0) < 5) {
      out.push({
        type: "warning",
        icon: AlertTriangle,
        color: "text-yellow-600",
        bg: "bg-yellow-50",
        message: "⚠ Production level is under average."
      });
    }

    if ((emp.absence_days || 0) > 2) {
      out.push({
        type: "warning",
        icon: AlertTriangle,
        color: "text-red-600",
        bg: "bg-red-50",
        message: "⚠ Employee absence rate is increasing."
      });
    }

    if ((emp.stress_score || 0) > 0.7) {
      out.push({
        type: "critical",
        icon: AlertTriangle,
        color: "text-red-600",
        bg: "bg-red-50",
        message: "⚠ Possible stress detected - recommend wellness check."
      });
    }

    if ((emp.tasks_completed || 0) > 20) {
      out.push({
        type: "success",
        icon: Star,
        color: "text-green-600",
        bg: "bg-green-50",
        message: "⭐ Excellent performance this period."
      });
    }

    if ((emp.rare_score || 0) > 85) {
      out.push({
        type: "success",
        icon: TrendingUp,
        color: "text-blue-600",
        bg: "bg-blue-50",
        message: "🏆 Outstanding RARE score - consider for promotion."
      });
    }

    setInsights(out);
  };

  if (!employee) {
    return (
      <Card>
        <CardContent className="p-6 text-center text-gray-500">
          Select an employee to see RARE AI analysis
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-2 border-[#00B4D8]/30">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-slate-900">
          <Users className="w-5 h-5 text-[#00B4D8]" />
          RARE HR Analysis - {employee.name}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {/* Employee Stats */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="text-xs text-gray-600">Tasks Completed</p>
              <p className="text-2xl font-bold text-slate-900">{employee.tasks_completed || 0}</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="text-xs text-gray-600">RARE Score</p>
              <p className="text-2xl font-bold text-[#00B4D8]">{employee.rare_score || 0}</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="text-xs text-gray-600">Absence Days</p>
              <p className="text-2xl font-bold text-slate-900">{employee.absence_days || 0}</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="text-xs text-gray-600">Status</p>
              <Badge className={employee.status === "active" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
                {employee.status || "N/A"}
              </Badge>
            </div>
          </div>

          {/* Insights */}
          {insights.length > 0 ? (
            <div className="space-y-2">
              {insights.map((insight, idx) => {
                const Icon = insight.icon;
                return (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className={`flex items-start gap-3 p-3 rounded-lg ${insight.bg} border border-${insight.color.replace('text-', '')}/20`}
                  >
                    <Icon className={`w-5 h-5 ${insight.color} mt-0.5`} />
                    <p className="text-sm text-slate-700 flex-1">{insight.message}</p>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-6 text-gray-500">
              <p>✅ No issues detected - performance is nominal</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}