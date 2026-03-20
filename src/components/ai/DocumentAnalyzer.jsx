import { base44 } from "@/api/base44Client";

export default class DocumentAnalyzer {
  
  static async analyzeDocument(file) {
    try {
      const fileType = file.type || this.getFileType(file.name);
      
      // Upload file first
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      
      // Analyze based on file type
      let analysis = null;
      
      switch (fileType) {
        case 'application/pdf':
        case 'pdf':
          analysis = await this.analyzePDF(file_url, file.name);
          break;
        case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
        case 'docx':
          analysis = await this.analyzeDOCX(file_url, file.name);
          break;
        case 'text/html':
        case 'html':
          analysis = await this.analyzeHTML(file_url, file.name);
          break;
        case 'text/csv':
        case 'csv':
          analysis = await this.analyzeCSV(file_url, file.name);
          break;
        default:
          analysis = await this.analyzeGeneric(file_url, file.name);
      }
      
      return {
        success: true,
        file_url,
        file_name: file.name,
        file_type: fileType,
        analysis
      };
    } catch (error) {
      console.error('Document analysis error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  static getFileType(filename) {
    const ext = filename.split('.').pop().toLowerCase();
    const typeMap = {
      'pdf': 'application/pdf',
      'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'html': 'text/html',
      'csv': 'text/csv'
    };
    return typeMap[ext] || ext;
  }

  static async analyzePDF(fileUrl, fileName) {
    const response = await base44.integrations.Core.InvokeLLM({
      prompt: `حلل هذا المستند PDF بشكل شامل:

📄 اسم الملف: ${fileName}

قدم:
1. ملخص تنفيذي (Executive Summary)
2. المواضيع الرئيسية
3. النقاط المهمة والتوصيات
4. البيانات الرقمية أو الإحصائيات
5. التواريخ والمواعيد المهمة
6. أي إجراءات مطلوبة`,
      file_urls: [fileUrl],
      response_json_schema: {
        type: "object",
        properties: {
          summary: { type: "string" },
          main_topics: { type: "array", items: { type: "string" } },
          key_points: { type: "array", items: { type: "string" } },
          statistics: { type: "array", items: { type: "object" } },
          important_dates: { type: "array", items: { type: "string" } },
          actions_required: { type: "array", items: { type: "string" } },
          document_type: { type: "string" },
          confidence: { type: "number" }
        }
      }
    });
    
    return response;
  }

  static async analyzeDOCX(fileUrl, fileName) {
    const response = await base44.integrations.Core.InvokeLLM({
      prompt: `حلل هذا المستند Word:

📝 اسم الملف: ${fileName}

استخرج:
1. نوع المستند (عقد، تقرير، مقترح، إلخ)
2. الملخص التنفيذي
3. الأطراف المعنية
4. البنود والشروط الرئيسية
5. الأرقام والمبالغ المالية
6. التواريخ المهمة`,
      file_urls: [fileUrl],
      response_json_schema: {
        type: "object",
        properties: {
          document_type: { type: "string" },
          summary: { type: "string" },
          parties_involved: { type: "array", items: { type: "string" } },
          key_terms: { type: "array", items: { type: "string" } },
          financial_data: { type: "array", items: { type: "object" } },
          important_dates: { type: "array", items: { type: "string" } }
        }
      }
    });
    
    return response;
  }

  static async analyzeHTML(fileUrl, fileName) {
    const response = await base44.integrations.Core.InvokeLLM({
      prompt: `حلل هذه الصفحة HTML:

🌐 اسم الملف: ${fileName}

استخرج:
1. المحتوى الرئيسي
2. العناوين والأقسام
3. الروابط المهمة
4. البيانات المنظمة (جداول، قوائم)
5. أي معلومات اتصال`,
      file_urls: [fileUrl],
      response_json_schema: {
        type: "object",
        properties: {
          main_content: { type: "string" },
          headings: { type: "array", items: { type: "string" } },
          important_links: { type: "array", items: { type: "object" } },
          structured_data: { type: "array", items: { type: "object" } },
          contact_info: { type: "object" }
        }
      }
    });
    
    return response;
  }

  static async analyzeCSV(fileUrl, fileName) {
    const response = await base44.integrations.Core.InvokeLLM({
      prompt: `حلل هذا الملف CSV:

📊 اسم الملف: ${fileName}

قدم:
1. عدد الصفوف والأعمدة
2. أنواع البيانات في كل عمود
3. الإحصائيات الأساسية (Min, Max, Average)
4. الأنماط والاتجاهات
5. القيم الشاذة أو المفقودة
6. التوصيات لتحسين البيانات`,
      file_urls: [fileUrl],
      response_json_schema: {
        type: "object",
        properties: {
          rows_count: { type: "number" },
          columns_count: { type: "number" },
          columns: { type: "array", items: { type: "object" } },
          statistics: { type: "object" },
          patterns: { type: "array", items: { type: "string" } },
          anomalies: { type: "array", items: { type: "string" } },
          recommendations: { type: "array", items: { type: "string" } }
        }
      }
    });
    
    return response;
  }

  static async analyzeGeneric(fileUrl, fileName) {
    const response = await base44.integrations.Core.InvokeLLM({
      prompt: `حلل هذا الملف:

📎 اسم الملف: ${fileName}

قدم أي معلومات مفيدة يمكن استخراجها من المحتوى.`,
      file_urls: [fileUrl]
    });
    
    return {
      summary: response,
      file_name: fileName
    };
  }
}