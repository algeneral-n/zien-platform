import React, { useMemo } from 'react';
import ReactQuill from 'react-quill';
import { useLanguage } from '../hooks/useLanguage';

export default function RichTextEditor({ 
  value, 
  onChange, 
  placeholder,
  minHeight = "200px",
  maxHeight = "400px",
  readOnly = false,
  simple = false 
}) {
  const { currentLang } = useLanguage();
  const isRTL = ['ar', 'ur'].includes(currentLang);

  const modules = useMemo(() => ({
    toolbar: simple ? [
      ['bold', 'italic', 'underline'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      ['link'],
      ['clean']
    ] : [
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'color': [] }, { 'background': [] }],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'indent': '-1'}, { 'indent': '+1' }],
      [{ 'align': [] }],
      ['link', 'image'],
      ['blockquote', 'code-block'],
      ['clean']
    ]
  }), [simple]);

  const formats = simple ? [
    'bold', 'italic', 'underline',
    'list', 'bullet',
    'link'
  ] : [
    'header',
    'bold', 'italic', 'underline', 'strike',
    'color', 'background',
    'list', 'bullet',
    'indent',
    'align',
    'link', 'image',
    'blockquote', 'code-block'
  ];

  return (
    <div 
      className="rich-text-editor-wrapper"
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <style>{`
        .rich-text-editor-wrapper .ql-container {
          min-height: ${minHeight};
          max-height: ${maxHeight};
          overflow-y: auto;
          font-family: 'Tajawal', 'Poppins', sans-serif;
          font-size: 14px;
          border-radius: 0 0 12px 12px;
          border-color: rgba(91, 192, 235, 0.3);
        }
        
        .rich-text-editor-wrapper .ql-toolbar {
          border-radius: 12px 12px 0 0;
          border-color: rgba(91, 192, 235, 0.3);
          background: linear-gradient(145deg, rgba(255,255,255,0.95) 0%, rgba(240,247,252,0.9) 100%);
        }
        
        .dark .rich-text-editor-wrapper .ql-toolbar {
          background: linear-gradient(145deg, rgba(13, 40, 71, 0.8) 0%, rgba(26, 74, 110, 0.6) 100%);
          border-color: rgba(91, 192, 235, 0.4);
        }
        
        .dark .rich-text-editor-wrapper .ql-container {
          background: rgba(13, 40, 71, 0.5);
          border-color: rgba(91, 192, 235, 0.4);
          color: white;
        }
        
        .dark .rich-text-editor-wrapper .ql-editor.ql-blank::before {
          color: rgba(255, 255, 255, 0.4);
        }
        
        .dark .rich-text-editor-wrapper .ql-stroke {
          stroke: rgba(91, 192, 235, 0.8) !important;
        }
        
        .dark .rich-text-editor-wrapper .ql-fill {
          fill: rgba(91, 192, 235, 0.8) !important;
        }
        
        .dark .rich-text-editor-wrapper .ql-picker-label {
          color: rgba(255, 255, 255, 0.8) !important;
        }
        
        .dark .rich-text-editor-wrapper .ql-picker-options {
          background: rgba(13, 40, 71, 0.95) !important;
          border-color: rgba(91, 192, 235, 0.4) !important;
        }
        
        .dark .rich-text-editor-wrapper .ql-picker-item {
          color: white !important;
        }
        
        .rich-text-editor-wrapper .ql-editor {
          direction: ${isRTL ? 'rtl' : 'ltr'};
          text-align: ${isRTL ? 'right' : 'left'};
        }
        
        .rich-text-editor-wrapper .ql-editor p,
        .rich-text-editor-wrapper .ql-editor li {
          line-height: 1.8;
        }
        
        .rich-text-editor-wrapper .ql-editor h1 {
          font-size: 1.75rem;
          font-weight: 700;
        }
        
        .rich-text-editor-wrapper .ql-editor h2 {
          font-size: 1.5rem;
          font-weight: 600;
        }
        
        .rich-text-editor-wrapper .ql-editor h3 {
          font-size: 1.25rem;
          font-weight: 600;
        }
        
        .rich-text-editor-wrapper .ql-editor blockquote {
          border-${isRTL ? 'right' : 'left'}: 4px solid rgba(91, 192, 235, 0.5);
          padding-${isRTL ? 'right' : 'left'}: 16px;
          margin: 12px 0;
          color: #666;
        }
        
        .dark .rich-text-editor-wrapper .ql-editor blockquote {
          color: #a0c4e8;
        }
        
        .rich-text-editor-wrapper .ql-editor pre.ql-syntax {
          background: #1e3a5f;
          color: #e0e0e0;
          border-radius: 8px;
          padding: 12px;
          overflow-x: auto;
        }
        
        .rich-text-editor-wrapper .ql-editor a {
          color: #3b7dd8;
          text-decoration: underline;
        }
        
        .dark .rich-text-editor-wrapper .ql-editor a {
          color: #5bc0eb;
        }
      `}</style>
      
      <ReactQuill
        theme="snow"
        value={value || ''}
        onChange={onChange}
        modules={modules}
        formats={formats}
        placeholder={placeholder || (currentLang === 'ar' ? 'ابدأ الكتابة هنا...' : 'Start writing here...')}
        readOnly={readOnly}
      />
    </div>
  );
}