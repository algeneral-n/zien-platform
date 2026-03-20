import { base44 } from "@/api/base44Client";

/**
 * محرك استعلام المستندات - يستخرج بيانات محددة من المستندات بناءً على أسئلة المستخدم
 * ✨ قدرات متقدمة: تحليل عقود، تقارير، فواتير، مستندات معقدة
 */
class DocumentQueryEngine {
  /**
   * استخلاص إجابة من مستند بناءً على سؤال المستخدم
   */
  async queryDocument(documentUrl, question, documentType = 'general', language = 'ar') {
    try {
      console.log('📄 Querying document:', { documentUrl, question, documentType });

      // استخراج محتوى المستند أولاً
      const documentContent = await this.extractDocumentContent(documentUrl, documentType);

      // توليد إجابة دقيقة من المحتوى
      const answer = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت محلل مستندات خبير. لديك مستند من نوع "${documentType}".

📄 محتوى المستند:
${JSON.stringify(documentContent, null, 2)}

❓ سؤال المستخدم:
"${question}"

تعليمات:
1. ابحث في المستند عن الإجابة الدقيقة
2. إذا كان السؤال عن رقم معين، استخرجه بدقة
3. إذا كان عن تاريخ، قدمه بصيغة واضحة
4. إذا كان عن شرط أو بند، اقتبسه كاملاً
5. إذا كانت المعلومة غير موجودة، قل ذلك بوضوح
6. قدم مصدر المعلومة (رقم الصفحة أو البند إن وجد)

الإجابة (بالعربية):`,
        response_json_schema: {
          type: 'object',
          properties: {
            answer: { type: 'string', description: 'الإجابة التفصيلية' },
            confidence: { type: 'number', description: 'نسبة الثقة 0-1' },
            source: { type: 'string', description: 'مصدر المعلومة في المستند' },
            relatedData: { 
              type: 'object', 
              description: 'بيانات إضافية ذات صلة',
              additionalProperties: true
            },
            suggestions: {
              type: 'array',
              items: { type: 'string' },
              description: 'أسئلة مقترحة ذات صلة'
            }
          },
          required: ['answer', 'confidence']
        }
      });

      return {
        ...answer,
        documentType,
        documentUrl,
        timestamp: new Date()
      };

    } catch (error) {
      console.error('Document query error:', error);
      return {
        answer: 'عذراً، حدث خطأ في تحليل المستند',
        confidence: 0,
        error: error.message
      };
    }
  }

  /**
   * استخراج محتوى من أنواع مختلفة من المستندات
   */
  async extractDocumentContent(fileUrl, documentType) {
    try {
      const schemas = {
        contract: {
          type: 'object',
          properties: {
            contract_number: { type: 'string' },
            parties: { 
              type: 'array', 
              items: { 
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  role: { type: 'string' },
                  address: { type: 'string' }
                }
              }
            },
            start_date: { type: 'string' },
            end_date: { type: 'string' },
            contract_value: { type: 'number' },
            payment_terms: { type: 'string' },
            terms_and_conditions: { 
              type: 'array',
              items: { type: 'string' }
            },
            clauses: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  content: { type: 'string' }
                }
              }
            },
            signatures_required: { type: 'array', items: { type: 'string' } },
            renewal_terms: { type: 'string' },
            termination_clause: { type: 'string' }
          }
        },
        report: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            date: { type: 'string' },
            author: { type: 'string' },
            executive_summary: { type: 'string' },
            key_findings: { type: 'array', items: { type: 'string' } },
            recommendations: { type: 'array', items: { type: 'string' } },
            data_tables: { 
              type: 'array',
              items: { type: 'object', additionalProperties: true }
            },
            conclusions: { type: 'string' },
            appendices: { type: 'array', items: { type: 'string' } }
          }
        },
        invoice: {
          type: 'object',
          properties: {
            invoice_number: { type: 'string' },
            client_name: { type: 'string' },
            client_email: { type: 'string' },
            issue_date: { type: 'string' },
            due_date: { type: 'string' },
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  description: { type: 'string' },
                  quantity: { type: 'number' },
                  unit_price: { type: 'number' },
                  total: { type: 'number' }
                }
              }
            },
            subtotal: { type: 'number' },
            tax_amount: { type: 'number' },
            total_amount: { type: 'number' },
            currency: { type: 'string' },
            payment_terms: { type: 'string' }
          }
        },
        general: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            content: { type: 'string' },
            key_points: { type: 'array', items: { type: 'string' } },
            dates: { type: 'array', items: { type: 'string' } },
            amounts: { type: 'array', items: { type: 'number' } },
            names: { type: 'array', items: { type: 'string' } },
            metadata: { type: 'object', additionalProperties: true }
          }
        }
      };

      const schema = schemas[documentType] || schemas.general;

      const result = await base44.integrations.Core.ExtractDataFromUploadedFile({
        file_url: fileUrl,
        json_schema: schema
      });

      if (result.status === 'success') {
        return result.output;
      } else {
        throw new Error(result.details || 'فشل استخراج البيانات');
      }

    } catch (error) {
      console.error('Extract content error:', error);
      throw error;
    }
  }

  /**
   * تحليل متعدد للمستندات - مقارنة بين مستندات متعددة
   */
  async compareDocuments(documents, comparisonQuestion, language = 'ar') {
    try {
      // استخراج محتوى جميع المستندات
      const contents = await Promise.all(
        documents.map(doc => this.extractDocumentContent(doc.url, doc.type))
      );

      // مقارنة ذكية بين المستندات
      const comparison = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت محلل مستندات خبير متخصص في المقارنة التفصيلية. لديك ${documents.length} مستندات للمقارنة.

${contents.map((content, i) => `
📄 المستند ${i + 1} (${documents[i].name}):
${JSON.stringify(content, null, 2)}
`).join('\n')}

❓ السؤال:
"${comparisonQuestion}"

قدم تحليل مقارن شامل ومفصّل يتضمن:

1️⃣ الفروقات الرئيسية:
   - فروقات المبالغ والأرقام
   - فروقات التواريخ والمواعيد
   - فروقات البنود والشروط
   - فروقات الأطراف المعنية

2️⃣ التشابهات:
   - نقاط الاتفاق الرئيسية
   - البنود المشتركة
   - الصياغات المتطابقة

3️⃣ تحليل المخاطر المقارن:
   - أي مستند أكثر خطورة؟ ولماذا؟
   - البنود الغامضة في كل مستند
   - الثغرات القانونية
   - الالتزامات الخفية

4️⃣ التوصيات:
   - أي مستند أفضل؟
   - ما يجب تعديله
   - نقاط التفاوض
   - تحذيرات مهمة

5️⃣ الجداول المقارنة:
   - مقارنة الأرقام والمبالغ
   - مقارنة التواريخ
   - مقارنة الشروط

الرد بالعربية بشكل مفصّل:`,
        response_json_schema: {
          type: 'object',
          properties: {
            summary: { type: 'string', description: 'ملخص تنفيذي شامل للمقارنة' },
            differences: { 
              type: 'object',
              properties: {
                financial: { type: 'array', items: { type: 'string' } },
                dates: { type: 'array', items: { type: 'string' } },
                terms: { type: 'array', items: { type: 'string' } },
                parties: { type: 'array', items: { type: 'string' } }
              }
            },
            similarities: { type: 'array', items: { type: 'string' } },
            risk_comparison: {
              type: 'object',
              properties: {
                document1_risks: { type: 'array', items: { type: 'string' } },
                document2_risks: { type: 'array', items: { type: 'string' } },
                overall_assessment: { type: 'string' },
                recommended_document: { type: 'string' }
              }
            },
            key_points: { type: 'array', items: { type: 'string' } },
            recommendations: { type: 'array', items: { type: 'string' } },
            comparison_table: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  aspect: { type: 'string' },
                  document1: { type: 'string' },
                  document2: { type: 'string' },
                  winner: { type: 'string' }
                }
              }
            },
            red_flags: { type: 'array', items: { type: 'string' } },
            negotiation_leverage: { type: 'array', items: { type: 'string' } }
          }
        }
      });

      return comparison;

    } catch (error) {
      console.error('Compare documents error:', error);
      throw error;
    }
  }

  /**
   * 🆕 تحليل عقد متعمق مع استخراج المخاطر والفرص
   */
  async deepContractAnalysis(contractUrl) {
    try {
      const content = await this.extractDocumentContent(contractUrl, 'contract');

      const analysis = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت محامي خبير وخبير تحليل عقود. حلل العقد التالي بشكل شامل ومتعمق:

📄 العقد:
${JSON.stringify(content, null, 2)}

قدم تحليل احترافي كامل يتضمن:

🔍 التحليل الهيكلي:
- جودة الصياغة القانونية
- اكتمال البنود الأساسية
- وضوح اللغة المستخدمة

⚠️ المخاطر المحتملة:
- مخاطر مالية (عقوبات، رسوم خفية، التزامات مالية)
- مخاطر قانونية (بنود غير قانونية، ثغرات)
- مخاطر تنفيذية (صعوبة التطبيق، غموض)
- مخاطر زمنية (مدد غير واقعية، تجديد تلقائي)

💰 التحليل المالي:
- المبالغ والأرقام الرئيسية
- شروط الدفع والعقوبات
- التكاليف الخفية
- ضمانات الدفع

📊 نقاط القوة والضعف:
- ما يحمي الطرف الأول
- ما يحمي الطرف الثاني
- البنود المتوازنة
- البنود المنحازة

🎯 التوصيات:
- بنود يجب تعديلها
- بنود يجب إضافتها
- نقاط تفاوض
- خطوات الحماية

الرد بالعربية بشكل تفصيلي واحترافي:`,
        response_json_schema: {
          type: 'object',
          properties: {
            overall_score: { type: 'number', description: 'تقييم إجمالي من 100' },
            executive_summary: { type: 'string' },
            structural_analysis: {
              type: 'object',
              properties: {
                drafting_quality: { type: 'string' },
                completeness_score: { type: 'number' },
                clarity_score: { type: 'number' },
                missing_clauses: { type: 'array', items: { type: 'string' } }
              }
            },
            risk_analysis: {
              type: 'object',
              properties: {
                financial_risks: { type: 'array', items: { 
                  type: 'object',
                  properties: {
                    risk: { type: 'string' },
                    severity: { type: 'string' },
                    mitigation: { type: 'string' }
                  }
                }},
                legal_risks: { type: 'array', items: { type: 'string' } },
                execution_risks: { type: 'array', items: { type: 'string' } },
                timeline_risks: { type: 'array', items: { type: 'string' } },
                overall_risk_level: { type: 'string', enum: ['منخفض', 'متوسط', 'عالي', 'حرج'] }
              }
            },
            financial_breakdown: {
              type: 'object',
              properties: {
                total_value: { type: 'number' },
                payment_terms_summary: { type: 'string' },
                penalties: { type: 'array', items: { type: 'string' } },
                hidden_costs: { type: 'array', items: { type: 'string' } }
              }
            },
            strengths: { type: 'array', items: { type: 'string' } },
            weaknesses: { type: 'array', items: { type: 'string' } },
            red_flags: { type: 'array', items: { 
              type: 'object',
              properties: {
                flag: { type: 'string' },
                explanation: { type: 'string' },
                urgency: { type: 'string' }
              }
            }},
            recommendations: {
              type: 'object',
              properties: {
                must_change: { type: 'array', items: { type: 'string' } },
                should_add: { type: 'array', items: { type: 'string' } },
                negotiation_points: { type: 'array', items: { type: 'string' } },
                protection_steps: { type: 'array', items: { type: 'string' } }
              }
            },
            detailed_clause_review: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  clause_title: { type: 'string' },
                  clause_content: { type: 'string' },
                  analysis: { type: 'string' },
                  risk_level: { type: 'string' },
                  recommendation: { type: 'string' }
                }
              }
            }
          }
        }
      });

      return analysis;

    } catch (error) {
      console.error('Deep contract analysis error:', error);
      throw error;
    }
  }

  /**
   * 🆕 استخراج جداول معقدة بدقة عالية
   */
  async extractComplexTables(documentUrl, documentType = 'report') {
    try {
      const content = await this.extractDocumentContent(documentUrl, documentType);

      const tables = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت خبير في استخراج الجداول من المستندات. استخرج جميع الجداول بأعلى دقة:

📊 المستند:
${JSON.stringify(content, null, 2)}

المطلوب:
1. تحديد جميع الجداول في المستند
2. استخراج العناوين بدقة
3. استخراج أسماء الأعمدة كاملة
4. استخراج جميع صفوف البيانات
5. حساب المجاميع إن وجدت
6. تحديد العلاقات بين الجداول
7. استخراج الحواشي والملاحظات

الرد بصيغة منظمة بالعربية:`,
        response_json_schema: {
          type: 'object',
          properties: {
            tables: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  table_number: { type: 'number' },
                  title: { type: 'string' },
                  description: { type: 'string' },
                  columns: { 
                    type: 'array', 
                    items: {
                      type: 'object',
                      properties: {
                        name: { type: 'string' },
                        data_type: { type: 'string' },
                        unit: { type: 'string' }
                      }
                    }
                  },
                  rows: { 
                    type: 'array',
                    items: { 
                      type: 'object',
                      additionalProperties: true
                    }
                  },
                  totals: { type: 'object', additionalProperties: true },
                  footnotes: { type: 'array', items: { type: 'string' } },
                  insights: { type: 'string' }
                }
              }
            },
            table_relationships: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  table1: { type: 'number' },
                  table2: { type: 'number' },
                  relationship: { type: 'string' }
                }
              }
            },
            data_quality_score: { type: 'number', description: 'من 0-100' }
          }
        }
      });

      return tables;

    } catch (error) {
      console.error('Extract complex tables error:', error);
      throw error;
    }
  }

  /**
   * 🆕 تحليل التقارير المالية المعقدة
   */
  async analyzeFinancialReport(reportUrl) {
    try {
      const content = await this.extractDocumentContent(reportUrl, 'report');

      const analysis = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت محلل مالي خبير. حلل التقرير المالي التالي:

📊 التقرير:
${JSON.stringify(content, null, 2)}

قدم تحليل مالي احترافي شامل:

💰 المؤشرات المالية الرئيسية:
- الإيرادات والأرباح
- التكاليف والمصروفات
- الهوامش الربحية
- التدفقات النقدية
- الأصول والالتزامات

📈 التحليل الزمني:
- الاتجاهات (صاعد/هابط)
- معدلات النمو
- التقلبات الموسمية

🎯 نقاط القوة والضعف:
- الأداء القوي
- المجالات الضعيفة
- الفرص المتاحة
- التهديدات المحتملة

⚠️ التحذيرات:
- مؤشرات خطر
- اتجاهات سلبية
- مشاكل محتملة

💡 التوصيات:
- خطوات تحسين الأداء
- مجالات التوفير
- فرص الاستثمار

الرد بالعربية:`,
        response_json_schema: {
          type: 'object',
          properties: {
            financial_health_score: { type: 'number', description: 'من 0-100' },
            key_metrics: {
              type: 'object',
              properties: {
                revenue: { type: 'number' },
                profit: { type: 'number' },
                expenses: { type: 'number' },
                profit_margin: { type: 'number' },
                growth_rate: { type: 'number' }
              }
            },
            trend_analysis: {
              type: 'object',
              properties: {
                overall_trend: { type: 'string', enum: ['صاعد', 'هابط', 'مستقر', 'متقلب'] },
                revenue_trend: { type: 'string' },
                profit_trend: { type: 'string' },
                forecast: { type: 'string' }
              }
            },
            strengths: { type: 'array', items: { type: 'string' } },
            weaknesses: { type: 'array', items: { type: 'string' } },
            opportunities: { type: 'array', items: { type: 'string' } },
            threats: { type: 'array', items: { type: 'string' } },
            warnings: { type: 'array', items: { 
              type: 'object',
              properties: {
                warning: { type: 'string' },
                severity: { type: 'string', enum: ['منخفض', 'متوسط', 'عالي', 'حرج'] },
                action_required: { type: 'string' }
              }
            }},
            recommendations: {
              type: 'object',
              properties: {
                immediate_actions: { type: 'array', items: { type: 'string' } },
                short_term: { type: 'array', items: { type: 'string' } },
                long_term: { type: 'array', items: { type: 'string' } }
              }
            }
          }
        }
      });

      return analysis;

    } catch (error) {
      console.error('Financial report analysis error:', error);
      throw error;
    }
  }

  /**
   * استخراج بيانات محددة متعددة من مستند واحد
   */
  async extractMultipleFields(documentUrl, fields, documentType = 'general') {
    try {
      const content = await this.extractDocumentContent(documentUrl, documentType);

      const extracted = {};

      for (const field of fields) {
        const result = await base44.integrations.Core.InvokeLLM({
          prompt: `من المستند التالي:
${JSON.stringify(content, null, 2)}

استخرج: ${field.name}
الوصف: ${field.description || ''}

الرد بقيمة واحدة فقط، بدون شرح:`,
          response_json_schema: {
            type: 'object',
            properties: {
              value: { type: field.type || 'string' },
              confidence: { type: 'number' }
            }
          }
        });

        extracted[field.name] = result;
      }

      return extracted;

    } catch (error) {
      console.error('Extract multiple fields error:', error);
      throw error;
    }
  }

  /**
   * تلخيص مستند طويل مع نقاط رئيسية
   */
  async summarizeDocument(documentUrl, documentType = 'general', detailLevel = 'medium') {
    try {
      const content = await this.extractDocumentContent(documentUrl, documentType);

      const lengthInstructions = {
        short: 'ملخص قصير جداً في 3-5 نقاط',
        medium: 'ملخص متوسط في 8-10 نقاط',
        detailed: 'ملخص تفصيلي كامل مع جميع النقاط المهمة'
      };

      const summary = await base44.integrations.Core.InvokeLLM({
        prompt: `لديك مستند من نوع "${documentType}".

📄 المحتوى:
${JSON.stringify(content, null, 2)}

مطلوب: ${lengthInstructions[detailLevel]}

قدم:
1. الملخص التنفيذي
2. النقاط الرئيسية
3. التواريخ المهمة
4. الأرقام والمبالغ الرئيسية
5. البنود الحرجة أو المخاطر

الرد بالعربية:`,
        response_json_schema: {
          type: 'object',
          properties: {
            executive_summary: { type: 'string' },
            key_points: { type: 'array', items: { type: 'string' } },
            important_dates: { 
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  date: { type: 'string' },
                  description: { type: 'string' }
                }
              }
            },
            key_numbers: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  label: { type: 'string' },
                  value: { type: 'number' },
                  currency: { type: 'string' }
                }
              }
            },
            critical_clauses: { type: 'array', items: { type: 'string' } },
            risks: { type: 'array', items: { type: 'string' } },
            actionable_items: { type: 'array', items: { type: 'string' } }
          }
        }
      });

      return summary;

    } catch (error) {
      console.error('Summarize document error:', error);
      throw error;
    }
  }

  /**
   * البحث عن نمط أو كلمة مفتاحية في مستند
   */
  async searchInDocument(documentUrl, searchQuery, documentType = 'general') {
    try {
      const content = await this.extractDocumentContent(documentUrl, documentType);

      const searchResult = await base44.integrations.Core.InvokeLLM({
        prompt: `ابحث في المستند التالي:
${JSON.stringify(content, null, 2)}

عن: "${searchQuery}"

قدم:
1. جميع الإشارات للكلمة أو النمط
2. السياق المحيط بكل إشارة
3. الصفحة أو القسم إن وجد

الرد بالعربية:`,
        response_json_schema: {
          type: 'object',
          properties: {
            found: { type: 'boolean' },
            occurrences: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  text: { type: 'string' },
                  context: { type: 'string' },
                  location: { type: 'string' }
                }
              }
            },
            total_count: { type: 'number' },
            summary: { type: 'string' }
          }
        }
      });

      return searchResult;

    } catch (error) {
      console.error('Search in document error:', error);
      throw error;
    }
  }

  /**
   * تحليل المخاطر في عقد
   */
  async analyzeContractRisks(contractUrl) {
    try {
      const content = await this.extractDocumentContent(contractUrl, 'contract');

      const riskAnalysis = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت محامي وخبير تحليل عقود. حلل العقد التالي للمخاطر:

📄 العقد:
${JSON.stringify(content, null, 2)}

قدم تحليل شامل للمخاطر:
1. المخاطر المالية
2. المخاطر القانونية
3. البنود الغامضة أو الخطرة
4. بنود الإنهاء والعقوبات
5. الالتزامات المخفية
6. توصيات للحماية

الرد بالعربية:`,
        response_json_schema: {
          type: 'object',
          properties: {
            overall_risk_level: { 
              type: 'string', 
              enum: ['منخفض', 'متوسط', 'عالي', 'حرج'] 
            },
            financial_risks: { type: 'array', items: { type: 'string' } },
            legal_risks: { type: 'array', items: { type: 'string' } },
            ambiguous_clauses: { type: 'array', items: { type: 'string' } },
            termination_terms: { type: 'string' },
            hidden_obligations: { type: 'array', items: { type: 'string' } },
            recommendations: { type: 'array', items: { type: 'string' } },
            red_flags: { type: 'array', items: { type: 'string' } },
            negotiation_points: { type: 'array', items: { type: 'string' } }
          }
        }
      });

      return riskAnalysis;

    } catch (error) {
      console.error('Contract risk analysis error:', error);
      throw error;
    }
  }

  /**
   * مقارنة عقد مع معايير قانونية
   */
  async validateContractCompliance(contractUrl, jurisdiction = 'UAE') {
    try {
      const content = await this.extractDocumentContent(contractUrl, 'contract');

      const compliance = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت خبير قانوني في ${jurisdiction}. راجع العقد التالي للامتثال:

📄 العقد:
${JSON.stringify(content, null, 2)}

تحقق من:
1. الامتثال للقوانين المحلية
2. البنود الإلزامية المفقودة
3. الصياغة القانونية السليمة
4. حقوق الأطراف
5. متطلبات الإفصاح

الرد بالعربية:`,
        response_json_schema: {
          type: 'object',
          properties: {
            is_compliant: { type: 'boolean' },
            compliance_score: { type: 'number', description: 'من 0 إلى 100' },
            missing_clauses: { type: 'array', items: { type: 'string' } },
            non_compliant_sections: { type: 'array', items: { type: 'string' } },
            legal_issues: { type: 'array', items: { type: 'string' } },
            required_amendments: { type: 'array', items: { type: 'string' } },
            strengths: { type: 'array', items: { type: 'string' } }
          }
        }
      });

      return compliance;

    } catch (error) {
      console.error('Compliance validation error:', error);
      throw error;
    }
  }

  /**
   * استخراج جداول البيانات من التقارير
   */
  async extractTablesFromReport(reportUrl) {
    try {
      const content = await this.extractDocumentContent(reportUrl, 'report');

      // استخراج جداول منظمة
      const tables = await base44.integrations.Core.InvokeLLM({
        prompt: `من التقرير التالي، استخرج جميع الجداول بصيغة منظمة:

📊 التقرير:
${JSON.stringify(content, null, 2)}

استخرج:
1. عنوان كل جدول
2. الأعمدة
3. البيانات بصيغة منظمة

الرد بالعربية:`,
        response_json_schema: {
          type: 'object',
          properties: {
            tables: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  columns: { type: 'array', items: { type: 'string' } },
                  rows: { 
                    type: 'array',
                    items: { type: 'array', items: { type: 'string' } }
                  },
                  summary: { type: 'string' }
                }
              }
            }
          }
        }
      });

      return tables.tables;

    } catch (error) {
      console.error('Extract tables error:', error);
      throw error;
    }
  }

  /**
   * الإجابة على أسئلة متعددة من نفس المستند
   */
  async answerMultipleQuestions(documentUrl, questions, documentType = 'general') {
    try {
      const content = await this.extractDocumentContent(documentUrl, documentType);

      const answers = [];

      for (const question of questions) {
        const answer = await this.queryDocument(documentUrl, question, documentType);
        answers.push({
          question,
          ...answer
        });
      }

      return {
        documentUrl,
        documentType,
        answers,
        timestamp: new Date()
      };

    } catch (error) {
      console.error('Multiple questions error:', error);
      throw error;
    }
  }
}

export default new DocumentQueryEngine();