import React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Clock } from "lucide-react";

export default function IncidentsWidget({ incidents = [] }) {
  if (!incidents.length) return null;
  const latest = incidents[0];
  return (
    <Card className="p-4 border-2 border-orange-300 bg-orange-50">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-orange-600" />
          <span className="font-bold text-orange-800">تنبيه طريق</span>
        </div>
        <Badge className="bg-orange-600 text-white">{latest.severity === 'high' ? 'مرتفع' : 'متوسط'}</Badge>
      </div>
      <p className="text-sm text-orange-900">{latest.message}</p>
      <div className="flex items-center gap-1 text-[11px] text-orange-700 mt-2">
        <Clock className="w-3 h-3" />
        <span>{new Date(latest.timestamp).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}</span>
      </div>
    </Card>
  );
}