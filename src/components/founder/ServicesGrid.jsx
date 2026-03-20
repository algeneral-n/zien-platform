import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ActionLink from "../navigation/ActionLink";
import {
  Users, Building2, FileText, CreditCard, FileSignature, Folder,
  BarChart3, Shield, Plug, Key, Activity, Bot, Crown, Settings
} from "lucide-react";

const services = [
  { name: "Companies", page: "Companies", icon: Building2, color: "from-cyan-500 to-blue-600" },
  { name: "Users", page: "UserManagement", icon: Users, color: "from-violet-500 to-purple-600" },
  { name: "Invoices", page: "Invoices", icon: FileText, color: "from-blue-500 to-indigo-600" },
  { name: "Payments", page: "Payments", icon: CreditCard, color: "from-emerald-500 to-teal-600" },
  { name: "Contracts", page: "Contracts", icon: FileSignature, color: "from-indigo-500 to-purple-600" },
  { name: "Projects", page: "Projects", icon: Folder, color: "from-pink-500 to-rose-600" },
  { name: "Reports", page: "Reports", icon: BarChart3, color: "from-orange-500 to-amber-600" },
  { name: "Admin Panel", page: "AdminPanel", icon: Shield, color: "from-slate-500 to-gray-700" },
  { name: "Integrations", page: "Integrations", icon: Plug, color: "from-teal-500 to-cyan-600" },
  { name: "API Mgmt", page: "APIManagement", icon: Key, color: "from-green-500 to-emerald-600" },
  { name: "RARE Director", page: "RAREAI", icon: Bot, color: "from-purple-600 to-pink-600" },
  { name: "Founder Control", page: "FounderControl", icon: Crown, color: "from-yellow-600 to-orange-600" },
  { name: "Settings", page: "Settings", icon: Settings, color: "from-gray-500 to-slate-600" },
];

export default function ServicesGrid() {
  return (
    <Card className="border-2">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-lg">الخدمات السريعة</h3>
          <Badge variant="outline">Real Navigation</Badge>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {services.map((s) => (
            <ActionLink key={s.page} toPage={s.page}>
              <div className="group cursor-pointer p-3 rounded-xl border hover:shadow-lg transition-all bg-white/70 dark:bg-white/10">
                <div className={`h-10 w-10 rounded-lg bg-gradient-to-br ${s.color} text-white flex items-center justify-center mb-2`}>
                  <s.icon className="w-5 h-5" />
                </div>
                <div className="text-sm font-semibold">{s.name}</div>
                <div className="text-xs text-muted-foreground group-hover:text-foreground">اذهب الآن</div>
              </div>
            </ActionLink>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}