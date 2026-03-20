import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  FileText, Eye, Check, Zap, Building2, Crown, 
  Sparkles, TrendingUp, Shield
} from "lucide-react";
import { motion } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const TEMPLATES = {
  invoice: [
    {
      id: "modern",
      name: "عصري",
      nameEn: "Modern",
      description: "تصميم عصري مع ألوان جذابة",
      icon: Sparkles,
      color: "from-purple-500 to-pink-600",
      isPro: false,
      preview: "/templates/invoice-modern.png"
    },
    {
      id: "classic",
      name: "كلاسيكي",
      nameEn: "Classic",
      description: "تصميم تقليدي احترافي",
      icon: FileText,
      color: "from-blue-500 to-cyan-600",
      isPro: false,
      preview: "/templates/invoice-classic.png"
    },
    {
      id: "minimal",
      name: "بسيط",
      nameEn: "Minimal",
      description: "تصميم نظيف وبسيط",
      icon: Zap,
      color: "from-gray-500 to-slate-600",
      isPro: false,
      preview: "/templates/invoice-minimal.png"
    },
    {
      id: "elegant",
      name: "أنيق",
      nameEn: "Elegant",
      description: "تصميم فاخر بخطوط راقية",
      icon: Crown,
      color: "from-amber-500 to-yellow-600",
      isPro: true,
      preview: "/templates/invoice-elegant.png"
    },
    {
      id: "corporate",
      name: "مؤسسي",
      nameEn: "Corporate",
      description: "تصميم مؤسسات كبرى",
      icon: Building2,
      color: "from-indigo-500 to-purple-600",
      isPro: true,
      preview: "/templates/invoice-corporate.png"
    },
    {
      id: "creative",
      name: "إبداعي",
      nameEn: "Creative",
      description: "تصميم مبتكر وجريء",
      icon: TrendingUp,
      color: "from-rose-500 to-orange-600",
      isPro: true,
      preview: "/templates/invoice-creative.png"
    }
  ],
  quote: [
    {
      id: "professional",
      name: "احترافي",
      nameEn: "Professional",
      description: "عرض سعر احترافي مفصل",
      icon: Shield,
      color: "from-green-500 to-emerald-600",
      isPro: false,
      preview: "/templates/quote-professional.png"
    },
    {
      id: "simple",
      name: "مبسط",
      nameEn: "Simple",
      description: "عرض سريع وواضح",
      icon: Zap,
      color: "from-blue-500 to-cyan-600",
      isPro: false,
      preview: "/templates/quote-simple.png"
    },
    {
      id: "detailed",
      name: "تفصيلي",
      nameEn: "Detailed",
      description: "عرض شامل بكل التفاصيل",
      icon: FileText,
      color: "from-orange-500 to-amber-600",
      isPro: true,
      preview: "/templates/quote-detailed.png"
    }
  ],
  contract: [
    {
      id: "standard",
      name: "قياسي",
      nameEn: "Standard",
      description: "عقد قياسي شامل",
      icon: FileText,
      color: "from-blue-500 to-indigo-600",
      isPro: false,
      preview: "/templates/contract-standard.png"
    },
    {
      id: "service",
      name: "خدمي",
      nameEn: "Service Agreement",
      description: "اتفاقية تقديم خدمات",
      icon: Shield,
      color: "from-cyan-500 to-teal-600",
      isPro: false,
      preview: "/templates/contract-service.png"
    },
    {
      id: "nda",
      name: "سرية",
      nameEn: "NDA",
      description: "اتفاقية عدم إفشاء",
      icon: Crown,
      color: "from-purple-500 to-pink-600",
      isPro: true,
      preview: "/templates/contract-nda.png"
    },
    {
      id: "employment",
      name: "توظيف",
      nameEn: "Employment",
      description: "عقد عمل موظف",
      icon: Building2,
      color: "from-green-500 to-emerald-600",
      isPro: true,
      preview: "/templates/contract-employment.png"
    },
    {
      id: "partnership",
      name: "شراكة",
      nameEn: "Partnership",
      description: "اتفاقية شراكة تجارية",
      icon: TrendingUp,
      color: "from-orange-500 to-red-600",
      isPro: true,
      preview: "/templates/contract-partnership.png"
    }
  ],
  report: [
    {
      id: "financial",
      name: "مالي",
      nameEn: "Financial",
      description: "تقرير مالي شامل",
      icon: TrendingUp,
      color: "from-green-500 to-emerald-600",
      isPro: false,
      preview: "/templates/report-financial.png"
    },
    {
      id: "executive",
      name: "تنفيذي",
      nameEn: "Executive Summary",
      description: "ملخص تنفيذي للإدارة",
      icon: Crown,
      color: "from-purple-500 to-indigo-600",
      isPro: true,
      preview: "/templates/report-executive.png"
    },
    {
      id: "analytical",
      name: "تحليلي",
      nameEn: "Analytical",
      description: "تقرير تحليلي متقدم",
      icon: Sparkles,
      color: "from-blue-500 to-cyan-600",
      isPro: true,
      preview: "/templates/report-analytical.png"
    }
  ]
};

export default function TemplateSelector({ type = "invoice", onSelect, selectedTemplate }) {
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const templates = TEMPLATES[type] || [];

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-2xl font-bold text-gray-900 mb-2">اختر نموذج {
          type === "invoice" ? "الفاتورة" :
          type === "quote" ? "عرض السعر" :
          type === "contract" ? "العقد" :
          "التقرير"
        }</h3>
        <p className="text-gray-600">
          اختر من بين النماذج الجاهزة أو صمم نموذجك الخاص
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {templates.map((template, index) => {
          const Icon = template.icon;
          const isSelected = selectedTemplate === template.id;
          
          return (
            <motion.div
              key={template.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className={`relative overflow-hidden hover:shadow-2xl transition-all duration-300 border-2 ${
                isSelected ? 'border-blue-500 shadow-xl' : 'border-gray-200'
              }`}>
                {template.isPro && (
                  <div className="absolute top-3 left-3 z-10">
                    <Badge className="bg-gradient-to-r from-amber-500 to-yellow-600 text-white">
                      <Crown className="w-3 h-3 ml-1" />
                      Pro
                    </Badge>
                  </div>
                )}
                
                {isSelected && (
                  <div className="absolute top-3 right-3 z-10">
                    <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center shadow-lg">
                      <Check className="w-5 h-5 text-white" />
                    </div>
                  </div>
                )}

                <CardContent className="p-0">
                  {/* Preview Image Area */}
                  <div className={`h-48 bg-gradient-to-br ${template.color} flex items-center justify-center relative overflow-hidden group`}>
                    <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-all"></div>
                    <Icon className="w-24 h-24 text-white/20 absolute" />
                    <div className="relative z-10">
                      <Icon className="w-16 h-16 text-white mx-auto mb-2" />
                      <p className="text-white font-bold text-lg">{template.name}</p>
                      <p className="text-white/80 text-sm">{template.nameEn}</p>
                    </div>
                    
                    {/* Hover Actions */}
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-3">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setPreviewTemplate(template)}
                        className="bg-white text-gray-900 hover:bg-gray-100"
                      >
                        <Eye className="w-4 h-4 ml-1" />
                        معاينة
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => onSelect(template.id)}
                        className="bg-blue-600 text-white hover:bg-blue-700"
                      >
                        <Check className="w-4 h-4 ml-1" />
                        اختيار
                      </Button>
                    </div>
                  </div>

                  {/* Template Info */}
                  <div className="p-4">
                    <p className="text-sm text-gray-600 mb-3">
                      {template.description}
                    </p>
                    
                    <Button
                      variant={isSelected ? "default" : "outline"}
                      onClick={() => onSelect(template.id)}
                      className={`w-full ${isSelected ? 'bg-blue-600 hover:bg-blue-700' : ''}`}
                      disabled={template.isPro && !hasPro()}
                    >
                      {isSelected ? (
                        <>
                          <Check className="w-4 h-4 ml-1" />
                          النموذج المختار
                        </>
                      ) : (
                        <>
                          <Zap className="w-4 h-4 ml-1" />
                          {template.isPro && !hasPro() ? 'ترقية للاستخدام' : 'استخدام هذا النموذج'}
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Custom Template Option */}
      <Card className="border-2 border-dashed border-blue-300 bg-blue-50/50">
        <CardContent className="p-8 text-center">
          <Sparkles className="w-16 h-16 text-blue-600 mx-auto mb-4" />
          <h4 className="text-xl font-bold text-gray-900 mb-2">
            هل تريد نموذجاً مخصصاً؟
          </h4>
          <p className="text-gray-600 mb-4">
            يمكنك تصميم نموذج خاص بك بألوان وشعار شركتك
          </p>
          <Button className="bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700">
            <Sparkles className="w-5 h-5 ml-2" />
            صمم نموذجك الخاص
          </Button>
        </CardContent>
      </Card>

      {/* Preview Dialog */}
      {previewTemplate && (
        <Dialog open={!!previewTemplate} onOpenChange={() => setPreviewTemplate(null)}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl flex items-center gap-2">
                معاينة نموذج: {previewTemplate.name}
                {previewTemplate.isPro && (
                  <Badge className="bg-gradient-to-r from-amber-500 to-yellow-600">
                    <Crown className="w-3 h-3 ml-1" />
                    Pro
                  </Badge>
                )}
              </DialogTitle>
            </DialogHeader>
            
            <div className="mt-4 space-y-4">
              {/* Preview Placeholder */}
              <div className={`h-96 bg-gradient-to-br ${previewTemplate.color} rounded-2xl flex items-center justify-center`}>
                <div className="text-center text-white">
                  <previewTemplate.icon className="w-32 h-32 mx-auto mb-4 opacity-50" />
                  <p className="text-2xl font-bold mb-2">{previewTemplate.name}</p>
                  <p className="text-lg opacity-90">{previewTemplate.nameEn}</p>
                  <p className="mt-4 max-w-md mx-auto opacity-80">
                    {previewTemplate.description}
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={() => {
                    onSelect(previewTemplate.id);
                    setPreviewTemplate(null);
                  }}
                  className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700"
                  disabled={previewTemplate.isPro && !hasPro()}
                >
                  <Check className="w-5 h-5 ml-2" />
                  استخدام هذا النموذج
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setPreviewTemplate(null)}
                  className="flex-1"
                >
                  إغلاق
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

// Helper function - replace with actual subscription check
function hasPro() {
  const tier = localStorage.getItem('subscription_tier') || 'free';
  return tier === 'pro' || tier === 'business';
}

export { TEMPLATES };