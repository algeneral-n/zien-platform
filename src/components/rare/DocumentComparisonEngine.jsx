import { base44 } from "@/api/base44Client";
import DocumentQueryEngine from "./DocumentQueryEngine";

/**
 * 🆕 محرك مقارنة المستندات المتقدم
 * يقارن بين مستندين أو أكثر بدقة عالية
 */
class DocumentComparisonEngine {
  /**
   * مقارنة شاملة بين مستندين
   */
  async compareTwoDocuments(doc1Url, doc2Url, doc1Type, doc2Type) {
    try {
      console.log('📊 Comparing two documents...');

      // استخراج محتوى المستندين
      const [content1, content2] = await Promise.all([
        DocumentQueryEngine.extractDocumentContent(doc1Url, doc1Type),
        DocumentQueryEngine.extractDocumentContent(doc2Url, doc2Type)
      ]);

      // مقارنة متقدمة
      const comparison = await base44.integrations.Core.InvokeLLM({
        prompt: `أنت محلل مستندات محترف. قارن بين المستندين التاليين بشكل تفصيلي:

📄 المستند الأول:
${JSON.stringify(content1, null, 2)}

📄 المستند الثاني:
${JSON.stringify(content2, null, 2)}

قدم مقارنة شاملة:

1️⃣ الفروقات التفصيلية:
   - الأرقام والمبالغ
   - التواريخ والمواعيد
   - الشروط والبنود
   - الأطراف والأسماء
   - أي تفاصيل أخرى

2️⃣ التشابهات:
   - النقاط المشتركة
   - البنود المتطابقة

3️⃣ التحليل المقارن:
   - أي مستند أفضل؟ ولماذا؟
   - المخاطر في كل منهما
   - نقاط القوة لكل مستند
   - نقاط الضعف لكل مستند

4️⃣ جدول مقارنة:
   - قارن الجوانب الرئيسية في جدول

5️⃣ التوصية النهائية:
   - أي مستند تنصح به؟
   - ما يجب تعديله
   - خطوات العمل القادمة

الرد بالعربية:`,
        response_json_schema: {
          type: 'object',
          properties: {
            summary: { type: 'string' },
            differences: {
              type: 'object',
              properties: {
                amounts: { type: 'array', items: { type: 'string' } },
                dates: { type: 'array', items: { type: 'string' } },
                terms: { type: 'array', items: { type: 'string' } },
                parties: { type: 'array', items: { type: 'string' } },
                other: { type: 'array', items: { type: 'string' } }
              }
            },
            similarities: { type: 'array', items: { type: 'string' } },
            document1_analysis: {
              type: 'object',
              properties: {
                pros: { type: 'array', items: { type: 'string' } },
                cons: { type: 'array', items: { type: 'string' } },
                risks: { type: 'array', items: { type: 'string' } },
                score: { type: 'number' }
              }
            },
            document2_analysis: {
              type: 'object',
              properties: {
                pros: { type: 'array', items: { type: 'string' } },
                cons: { type: 'array', items: { type: 'string' } },
                risks: { type: 'array', items: { type: 'string' } },
                score: { type: 'number' }
              }
            },
            comparison_table: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  aspect: { type: 'string' },
                  document1: { type: 'string' },
                  document2: { type: 'string' },
                  better: { type: 'string' },
                  notes: { type: 'string' }
                }
              }
            },
            recommendation: {
              type: 'object',
              properties: {
                preferred_document: { type: 'string' },
                reasoning: { type: 'string' },
                required_changes: { type: 'array', items: { type: 'string' } },
                next_steps: { type: 'array', items: { type: 'string' } }
              }
            }
          }
        }
      });

      return comparison;

    } catch (error) {
      console.error('Compare two documents error:', error);
      throw error;
    }
  }

  /**
   * استخراج وتحليل جداول معقدة بدقة عالية
   */
  async extractAndAnalyzeTables(documentUrl, documentType = 'report') {
    try {
      const tables = await DocumentQueryEngine.extractComplexTables(documentUrl, documentType);

      // تحليل إضافي للجداول
      const analysis = await base44.integrations.Core.InvokeLLM({
        prompt: `حلل الجداول التالية المستخرجة من المستند:

${JSON.stringify(tables, null, 2)}

قدم:
1. ملخص لكل جدول
2. الاتجاهات والأنماط
3. القيم الشاذة
4. العلاقات بين الجداول
5. الرؤى الرئيسية

الرد بالعربية:`,
        response_json_schema: {
          type: 'object',
          properties: {
            table_summaries: { 
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  table_number: { type: 'number' },
                  summary: { type: 'string' },
                  key_values: { type: 'object', additionalProperties: true },
                  trends: { type: 'string' },
                  anomalies: { type: 'array', items: { type: 'string' } }
                }
              }
            },
            cross_table_insights: { type: 'array', items: { type: 'string' } },
            overall_insights: { type: 'string' },
            data_quality_issues: { type: 'array', items: { type: 'string' } }
          }
        }
      });

      return {
        tables: tables.tables,
        analysis,
        timestamp: new Date()
      };

    } catch (error) {
      console.error('Extract and analyze tables error:', error);
      throw error;
    }
  }

  /**
   * تحديد المخاطر في عقد بتفصيل أكبر
   */
  async identifyContractRisks(contractUrl, riskCategories = ['all']) {
    try {
      const riskAnalysis = await DocumentQueryEngine.analyzeContractRisks(contractUrl);

      // تصنيف إضافي للمخاطر
      const categorizedRisks = await base44.integrations.Core.InvokeLLM({
        prompt: `لديك تحليل مخاطر أولي:

${JSON.stringify(riskAnalysis, null, 2)}

صنّف المخاطر بشكل أعمق:

🔴 مخاطر حرجة (يجب معالجتها فوراً)
🟡 مخاطر متوسطة (يجب الانتباه لها)
🟢 مخاطر منخفضة (للعلم فقط)

ولكل خطر:
- الوصف التفصيلي
- التأثير المحتمل
- احتمالية الحدوث
- خطوات التخفيف
- البدائل المقترحة

الرد بالعربية:`,
        response_json_schema: {
          type: 'object',
          properties: {
            critical_risks: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  risk: { type: 'string' },
                  description: { type: 'string' },
                  impact: { type: 'string' },
                  probability: { type: 'string', enum: ['منخفض', 'متوسط', 'عالي'] },
                  mitigation_steps: { type: 'array', items: { type: 'string' } },
                  alternatives: { type: 'array', items: { type: 'string' } },
                  estimated_cost: { type: 'string' }
                }
              }
            },
            medium_risks: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  risk: { type: 'string' },
                  impact: { type: 'string' },
                  recommendation: { type: 'string' }
                }
              }
            },
            low_risks: { type: 'array', items: { type: 'string' } },
            overall_risk_matrix: {
              type: 'object',
              properties: {
                total_risks: { type: 'number' },
                critical_count: { type: 'number' },
                medium_count: { type: 'number' },
                low_count: { type: 'number' },
                risk_score: { type: 'number', description: 'من 0-100' }
              }
            },
            action_plan: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  priority: { type: 'number' },
                  action: { type: 'string' },
                  responsible: { type: 'string' },
                  timeline: { type: 'string' }
                }
              }
            }
          }
        }
      });

      return {
        original_analysis: riskAnalysis,
        categorized_risks: categorizedRisks,
        timestamp: new Date()
      };

    } catch (error) {
      console.error('Identify contract risks error:', error);
      throw error;
    }
  }
}

export default new DocumentComparisonEngine();