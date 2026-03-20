import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  FileText,
  Sparkles,
  Loader2,
  CheckCircle,
  Download,
  Eye,
  Wand2,
  Brain,
  Zap,
  FileSignature,
  DollarSign
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import ActivityLogger from "../activity/ActivityLogger";

const DOCUMENT_TYPES = [
  {
    id: "invoice",
    name: "فاتورة",
    icon: FileText,
    color: "from-green-500 to-emerald-600",
    entity: "Invoice",
    fields: ["invoice_number", "client_name", "client_email", "items", "total_amount"]
  },
  {
    id: "quote",
    name: "عرض سعر",
    icon: DollarSign,
    color: "from-blue-500 to-cyan-600",
    entity: "Quote",
    fields: ["quote_number", "client_name", "client_email", "items", "total_amount", "valid_until"]
  },
  {
    id: "contract",
    name: "عقد",
    icon: FileSignature,
    color: "from-purple-500 to-pink-600",
    entity: "Contract",
    fields: ["contract_number", "title", "client_name", "start_date", "end_date", "terms"]
  }
];

export default function DocumentGenerator() {
  const [selectedType, setSelectedType] = useState(DOCUMENT_TYPES[0]);
  const [description, setDescription] = useState("");
  const [companyId, setCompanyId] = useState("");
  const [companies, setCompanies] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [generatedDoc, setGeneratedDoc] = useState(null);
  const [step, setStep] = useState(1); // 1: Input, 2: Preview, 3: Success

  const queryClient = useQueryClient();

  React.useEffect(() => {
    loadCompanies();
  }, []);

  const loadCompanies = async () => {
    const data = await base44.entities.Company.list();
    setCompanies(data);
    if (data.length > 0) {
      setCompanyId(data[0].id);
    }
  };

  const createMutation = useMutation({
    mutationFn: async (docData) => {
      return base44.entities[selectedType.entity].create(docData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [selectedType.entity.toLowerCase()] });
      setStep(3);
    }
  });

  const generateDocument = async () => {
    if (!description.trim()) {
      alert("الرجاء إدخال وصف للوثيقة");
      return;
    }

    if (!companyId) {
      alert("الرجاء اختيار الشركة");
      return;
    }

    setGenerating(true);

    try {
      const company = companies.find(c => c.id === companyId);
      
      // Build AI prompt based on document type
      let prompt = "";
      
      if (selectedType.id === "invoice") {
        prompt = `أنت خبير في إنشاء الفواتير. قم بإنشاء فاتورة كاملة بناءً على الوصف التالي:

الوصف: ${description}

معلومات الشركة:
- الاسم: ${company.name}
- البريد: ${company.email}
- الهاتف: ${company.phone || 'N/A'}
- العنوان: ${company.address || 'N/A'}

يجب أن تحتوي الفاتورة على:
1. رقم فاتورة فريد (مثل: INV-${Date.now()})
2. اسم العميل
3. بريد العميل (اختياري)
4. هاتف العميل (اختياري)
5. تاريخ الإصدار (اليوم)
6. تاريخ الاستحقاق (بعد 30 يوم)
7. بنود الفاتورة (على الأقل 3 بنود) - كل بند يحتوي على: الوصف، الكمية، السعر، المجموع
8. المجموع الفرعي
9. الضريبة 5%
10. المبلغ الإجمالي
11. ملاحظات (اختيارية)

أرجع البيانات بصيغة JSON فقط بدون أي نص إضافي.`;

      } else if (selectedType.id === "quote") {
        prompt = `أنت خبير في إنشاء عروض الأسعار. قم بإنشاء عرض سعر كامل بناءً على الوصف التالي:

الوصف: ${description}

معلومات الشركة:
- الاسم: ${company.name}
- البريد: ${company.email}

يجب أن يحتوي عرض السعر على:
1. رقم عرض فريد (مثل: QUO-${Date.now()})
2. اسم العميل
3. بريد العميل
4. تاريخ الإصدار
5. صالح حتى (بعد 14 يوم)
6. بنود العرض (على الأقل 3 بنود)
7. المبلغ الإجمالي
8. ملاحظات

أرجع البيانات بصيغة JSON فقط.`;

      } else if (selectedType.id === "contract") {
        prompt = `أنت خبير قانوني في صياغة العقود. قم بإنشاء عقد احترافي بناءً على الوصف التالي:

الوصف: ${description}

معلومات الشركة:
- الاسم: ${company.name}
- البريد: ${company.email}

يجب أن يحتوي العقد على:
1. رقم عقد فريد (مثل: CON-${Date.now()})
2. عنوان العقد
3. اسم العميل/الطرف الثاني
4. بريد العميل
5. تاريخ البدء
6. تاريخ الانتهاء
7. قيمة العقد
8. الشروط والأحكام (على الأقل 5 بنود)
9. ملاحظات

أرجع البيانات بصيغة JSON فقط.`;
      }

      const jsonSchema = {
        type: "object",
        properties: selectedType.id === "invoice" ? {
          invoice_number: { type: "string" },
          client_name: { type: "string" },
          client_email: { type: "string" },
          client_phone: { type: "string" },
          issue_date: { type: "string" },
          due_date: { type: "string" },
          items: {
            type: "array",
            items: {
              type: "object",
              properties: {
                description: { type: "string" },
                quantity: { type: "number" },
                unit_price: { type: "number" },
                total: { type: "number" }
              }
            }
          },
          subtotal: { type: "number" },
          tax_amount: { type: "number" },
          total_amount: { type: "number" },
          currency: { type: "string" },
          status: { type: "string" },
          notes: { type: "string" }
        } : selectedType.id === "quote" ? {
          quote_number: { type: "string" },
          client_name: { type: "string" },
          client_email: { type: "string" },
          client_phone: { type: "string" },
          issue_date: { type: "string" },
          valid_until: { type: "string" },
          items: {
            type: "array",
            items: {
              type: "object",
              properties: {
                description: { type: "string" },
                quantity: { type: "number" },
                unit_price: { type: "number" },
                total: { type: "number" }
              }
            }
          },
          total_amount: { type: "number" },
          currency: { type: "string" },
          status: { type: "string" },
          notes: { type: "string" }
        } : {
          contract_number: { type: "string" },
          title: { type: "string" },
          client_name: { type: "string" },
          client_email: { type: "string" },
          start_date: { type: "string" },
          end_date: { type: "string" },
          contract_value: { type: "number" },
          currency: { type: "string" },
          status: { type: "string" },
          terms: { type: "string" },
          notes: { type: "string" }
        }
      };

      const result = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: jsonSchema
      });

      // Add company_id
      result.company_id = companyId;
      
      // Set default values
      if (selectedType.id === "invoice" || selectedType.id === "quote") {
        result.currency = result.currency || "AED";
        result.status = "مسودة";
      } else if (selectedType.id === "contract") {
        result.currency = result.currency || "AED";
        result.status = "مسودة";
      }

      setGeneratedDoc(result);
      setStep(2);

      // Log activity
      await ActivityLogger.aiQuery(
        `إنشاء ${selectedType.name} بالذكاء الاصطناعي`,
        description
      );

    } catch (error) {
      console.error("Error generating document:", error);
      alert("حدث خطأ أثناء إنشاء الوثيقة: " + error.message);
    } finally {
      setGenerating(false);
    }
  };

  const saveDocument = async () => {
    try {
      await createMutation.mutateAsync(generatedDoc);
      await ActivityLogger.create(
        selectedType.entity.toLowerCase(),
        generatedDoc[selectedType.fields[0]],
        `${selectedType.name} مُنشأ بالذكاء الاصطناعي`
      );
    } catch (error) {
      console.error("Error saving document:", error);
      alert("حدث خطأ أثناء حفظ الوثيقة");
    }
  };

  const reset = () => {
    setStep(1);
    setDescription("");
    setGeneratedDoc(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 text-white border-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Brain className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">مُولّد الوثائق بالذكاء الاصطناعي</h2>
              <p className="text-sm opacity-90 mt-1">
                أنشئ فواتير وعقود وعروض أسعار كاملة من الوصف فقط
              </p>
            </div>
          </CardTitle>
        </CardHeader>
      </Card>

      {/* Progress Indicator */}
      <div className="flex items-center justify-center gap-4">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all ${
              step >= s 
                ? 'bg-gradient-to-br from-purple-500 to-pink-600 text-white shadow-lg' 
                : 'bg-gray-200 text-gray-500'
            }`}>
              {step > s ? <CheckCircle className="w-5 h-5" /> : s}
            </div>
            {s < 3 && (
              <div className={`w-16 h-1 rounded ${step > s ? 'bg-purple-500' : 'bg-gray-200'}`}></div>
            )}
          </div>
        ))}
      </div>

      {/* Step 1: Input */}
      {step === 1 && (
        <AnimatePresence mode="wait">
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-6"
          >
            {/* Document Type Selection */}
            <Card>
              <CardHeader>
                <CardTitle>اختر نوع الوثيقة</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {DOCUMENT_TYPES.map((type) => {
                    const Icon = type.icon;
                    const isSelected = selectedType.id === type.id;
                    
                    return (
                      <button
                        key={type.id}
                        onClick={() => setSelectedType(type)}
                        className={`p-6 rounded-xl border-2 transition-all ${
                          isSelected
                            ? 'border-purple-500 bg-purple-50 shadow-lg'
                            : 'border-gray-200 hover:border-purple-300'
                        }`}
                      >
                        <div className={`w-12 h-12 bg-gradient-to-br ${type.color} rounded-lg flex items-center justify-center mb-3 mx-auto`}>
                          <Icon className="w-6 h-6 text-white" />
                        </div>
                        <h4 className="font-bold text-gray-900">{type.name}</h4>
                        {isSelected && (
                          <Badge className="bg-purple-600 text-white mt-2">
                            <Zap className="w-3 h-3 ml-1" />
                            محدد
                          </Badge>
                        )}
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Input Form */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wand2 className="w-5 h-5 text-purple-600" />
                  وصف الوثيقة
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>الشركة *</Label>
                  <Select value={companyId} onValueChange={setCompanyId}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {companies.map((company) => (
                        <SelectItem key={company.id} value={company.id}>
                          {company.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>وصف {selectedType.name} *</Label>
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder={
                      selectedType.id === "invoice" 
                        ? "مثال: فاتورة لعميل شركة XYZ عن خدمات استشارية لمدة 3 أشهر بقيمة 15,000 درهم، تتضمن استشارات قانونية وإدارية ومالية..."
                        : selectedType.id === "quote"
                        ? "مثال: عرض سعر لشركة ABC لتطوير موقع إلكتروني متكامل بـ 50,000 درهم، يشمل التصميم والبرمجة والاستضافة..."
                        : "مثال: عقد عمل مع مهندس برمجيات براتب 12,000 درهم شهرياً لمدة سنتين، يتضمن تأمين صحي وإجازات سنوية..."
                    }
                    rows={6}
                    className="mt-1"
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    💡 كن مفصلاً قدر الإمكان: اذكر اسم العميل، المبالغ، التواريخ، البنود، أي تفاصيل مهمة
                  </p>
                </div>

                <Button
                  onClick={generateDocument}
                  disabled={generating || !description.trim() || !companyId}
                  className="w-full bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-lg py-6"
                >
                  {generating ? (
                    <>
                      <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                      جاري الإنشاء بالذكاء الاصطناعي...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5 ml-2" />
                      إنشاء {selectedType.name} بالذكاء الاصطناعي
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
        </AnimatePresence>
      )}

      {/* Step 2: Preview */}
      {step === 2 && generatedDoc && (
        <AnimatePresence mode="wait">
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-6"
          >
            <Card className="border-2 border-purple-300 bg-gradient-to-br from-purple-50 to-pink-50">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-purple-700">
                    <Eye className="w-5 h-5" />
                    معاينة {selectedType.name}
                  </CardTitle>
                  <Badge className="bg-green-600 text-white">
                    <CheckCircle className="w-4 h-4 ml-1" />
                    تم الإنشاء بنجاح
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="bg-white p-6 rounded-xl border-2 border-purple-200">
                  <pre className="whitespace-pre-wrap font-sans text-sm">
                    {JSON.stringify(generatedDoc, null, 2)}
                  </pre>
                </div>

                <div className="flex gap-3 mt-6">
                  <Button
                    onClick={saveDocument}
                    disabled={createMutation.isPending}
                    className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
                  >
                    {createMutation.isPending ? (
                      <>
                        <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                        جاري الحفظ...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-5 h-5 ml-2" />
                        حفظ الوثيقة
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={reset}
                    className="flex-1"
                  >
                    إنشاء وثيقة جديدة
                  </Button>
                </div>
              </CardContent>
            </Card>
        </AnimatePresence>
      )}

      {/* Step 3: Success */}
      {step === 3 && (
        <AnimatePresence mode="wait">
          <motion.div
            key="step3"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-12"
          >
            <div className="w-24 h-24 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl">
              <CheckCircle className="w-12 h-12 text-white" />
            </div>
            <h3 className="text-3xl font-bold text-gray-900 mb-2">
              تم الحفظ بنجاح! 🎉
            </h3>
            <p className="text-gray-600 mb-8">
              تم إنشاء وحفظ {selectedType.name} في النظام
            </p>
            <Button
              onClick={reset}
              className="bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700"
            >
              <Sparkles className="w-5 h-5 ml-2" />
              إنشاء وثيقة جديدة
            </Button>
        </AnimatePresence>
      )}
    </div>
  );
}