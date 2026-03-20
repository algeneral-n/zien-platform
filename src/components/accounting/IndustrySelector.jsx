import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Factory, ShoppingBag, Briefcase, HardHat } from "lucide-react";
import { motion } from "framer-motion";

const industries = [
  {
    type: "commercial",
    name: "تجارية",
    icon: ShoppingBag,
    color: "from-blue-500 to-cyan-600",
    features: ["إدارة المخزون", "المبيعات والمشتريات", "الموردين والعملاء"]
  },
  {
    type: "industrial",
    name: "صناعية",
    icon: Factory,
    color: "from-orange-500 to-red-600",
    features: ["تكلفة الإنتاج", "المواد الخام", "العمالة المباشرة", "المخزون"]
  },
  {
    type: "consulting",
    name: "استشارية",
    icon: Briefcase,
    color: "from-purple-500 to-pink-600",
    features: ["ساعات العمل", "الخدمات المهنية", "الفواتير بالساعة"]
  },
  {
    type: "contracting",
    name: "مقاولات",
    icon: HardHat,
    color: "from-green-500 to-emerald-600",
    features: ["محاسبة المشاريع", "التكاليف المباشرة", "نسب الإنجاز"]
  }
];

export default function IndustrySelector({ selectedIndustry, onSelect }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {industries.map((industry, index) => {
        const Icon = industry.icon;
        const isSelected = selectedIndustry === industry.type;
        
        return (
          <motion.div
            key={industry.type}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card
              className={`cursor-pointer transition-all duration-300 ${
                isSelected 
                  ? 'border-4 border-purple-500 shadow-2xl scale-105' 
                  : 'hover:shadow-xl border-2 border-gray-200'
              }`}
              onClick={() => onSelect(industry.type)}
            >
              <CardContent className="p-6">
                <div className={`w-16 h-16 bg-gradient-to-br ${industry.color} rounded-2xl flex items-center justify-center mb-4 mx-auto`}>
                  <Icon className="w-9 h-9 text-white" />
                </div>
                <h3 className="text-xl font-bold text-center mb-3">{industry.name}</h3>
                <div className="space-y-1">
                  {industry.features.map((feature, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-gray-600">
                      <div className="w-1 h-1 bg-purple-500 rounded-full" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
                {isSelected && (
                  <Badge className="mt-3 w-full justify-center bg-purple-600">
                    محدد
                  </Badge>
                )}
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}