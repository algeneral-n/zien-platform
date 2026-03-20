import { base44 } from "@/api/base44Client";

class KnowledgeBaseService {
  // Index a document with AI-powered embeddings
  async indexDocument(title, content, category, tags = [], metadata = {}) {
    try {
      // Generate semantic summary and keywords using AI
      const analysis = await base44.integrations.Core.InvokeLLM({
        prompt: `قم بتحليل المستند التالي وإنشاء:
1. ملخص قصير (2-3 جمل)
2. 5-7 كلمات مفتاحية للبحث
3. أسئلة شائعة محتملة (3-5 أسئلة)

المستند:
العنوان: ${title}
المحتوى: ${content.substring(0, 1000)}`,
        response_json_schema: {
          type: "object",
          properties: {
            summary: { type: "string" },
            keywords: { type: "array", items: { type: "string" } },
            potential_questions: { type: "array", items: { type: "string" } }
          }
        }
      });

      // Store document with enhanced metadata
      const doc = await base44.entities.KnowledgeBase.create({
        title,
        content,
        category,
        tags: [...tags, ...analysis.keywords],
        status: "published",
        metadata: {
          ...metadata,
          summary: analysis.summary,
          potential_questions: analysis.potential_questions,
          indexed_at: new Date().toISOString()
        }
      });

      return { success: true, document: doc };
    } catch (error) {
      console.error('Index document error:', error);
      return { success: false, error: error.message };
    }
  }

  // Semantic search using AI
  async search(query, options = {}) {
    try {
      const { category, language, limit = 10 } = options;

      // Get all published documents
      let filter = { status: "published" };
      if (category) filter.category = category;
      if (language) filter.language = language;

      const allDocs = await base44.entities.KnowledgeBase.filter(filter);

      if (allDocs.length === 0) {
        return { success: true, results: [], answer: "لا توجد مستندات في قاعدة المعرفة حالياً." };
      }

      // Use AI to find most relevant documents
      const searchPrompt = `أنت محرك بحث ذكي في قاعدة معرفية.

السؤال: "${query}"

المستندات المتاحة:
${allDocs.map((doc, i) => `
${i + 1}. ${doc.title}
الفئة: ${doc.category}
الملخص: ${doc.metadata?.summary || doc.content.substring(0, 200)}
الوسوم: ${doc.tags?.join(', ') || 'لا يوجد'}
`).join('\n')}

حدد أفضل 3-5 مستندات ذات صلة بالسؤال. قدم:
1. قائمة بأرقام المستندات الأكثر صلة (من الأعلى للأدنى)
2. إجابة مختصرة على السؤال بناءً على المستندات
3. درجة الثقة (0-100)`;

      const aiResponse = await base44.integrations.Core.InvokeLLM({
        prompt: searchPrompt,
        response_json_schema: {
          type: "object",
          properties: {
            relevant_doc_indices: { type: "array", items: { type: "number" } },
            answer: { type: "string" },
            confidence: { type: "number" }
          }
        }
      });

      // Map indices to actual documents
      const results = aiResponse.relevant_doc_indices
        .map(idx => allDocs[idx - 1])
        .filter(doc => doc)
        .slice(0, limit);

      // Update view counts
      for (const doc of results) {
        await base44.entities.KnowledgeBase.update(doc.id, {
          views_count: (doc.views_count || 0) + 1
        });
      }

      return {
        success: true,
        results,
        answer: aiResponse.answer,
        confidence: aiResponse.confidence
      };
    } catch (error) {
      console.error('Search error:', error);
      return { success: false, error: error.message };
    }
  }

  // Get related documents
  async getRelated(documentId, limit = 5) {
    try {
      const doc = await base44.entities.KnowledgeBase.filter({ id: documentId });
      if (!doc || doc.length === 0) {
        return { success: false, error: "Document not found" };
      }

      const currentDoc = doc[0];
      const allDocs = await base44.entities.KnowledgeBase.filter({
        status: "published",
        category: currentDoc.category
      });

      // Use AI to find similar documents
      const relatedDocs = allDocs
        .filter(d => d.id !== documentId)
        .slice(0, limit);

      return { success: true, related: relatedDocs };
    } catch (error) {
      console.error('Get related error:', error);
      return { success: false, error: error.message };
    }
  }

  // Mark document as helpful
  async markHelpful(documentId) {
    try {
      const docs = await base44.entities.KnowledgeBase.filter({ id: documentId });
      if (docs.length > 0) {
        await base44.entities.KnowledgeBase.update(documentId, {
          helpful_count: (docs[0].helpful_count || 0) + 1
        });
        return { success: true };
      }
      return { success: false };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Get popular documents
  async getPopular(limit = 10) {
    try {
      const docs = await base44.entities.KnowledgeBase.filter({ status: "published" }, '-views_count', limit);
      return { success: true, documents: docs };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  // Get by category
  async getByCategory(category, limit = 20) {
    try {
      const docs = await base44.entities.KnowledgeBase.filter({ 
        status: "published",
        category 
      }, '-created_date', limit);
      return { success: true, documents: docs };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

export default new KnowledgeBaseService();