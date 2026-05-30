"use client";

import dynamic from 'next/dynamic';
import { useMemo } from 'react';

// Dynamically import Jodit Editor to prevent SSR issues
const JoditEditor = dynamic(() => import('jodit-react'), {
  ssr: false,
  loading: () => (
    <div style={{ minHeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #e5e7eb', borderRadius: 8, background: '#f9fafb' }}>
      <span style={{ color: '#6b7280' }}>Loading Professional Editor...</span>
    </div>
  )
});

export default function RichTextEditor({ value, onChange }: { value: string, onChange: (val: string) => void }) {
  const config = useMemo(() => ({
    readonly: false,
    direction: 'ltr' as const, // Fixes RTL/Urdu direction issues
    theme: 'default', // Modern styling
    height: 600,
    enableDragAndDropFileToEditor: true,
    uploader: {
      insertImageAsBase64URI: false,
      url: '/api/uploads', 
      format: 'json',
      isSuccess: (resp: any) => !resp.error,
      process: (resp: any) => ({ files: [resp.url], path: resp.url, baseurl: '', error: 0, msg: '' })
    },
    showCharsCounter: true,
    showWordsCounter: true,
    showXPathInStatusbar: false,
    placeholder: 'Write your professional content here...',
    defaultActionOnPaste: 'insert_as_html', // preserves formatting from word
    buttons: [
      'source', '|', // Code View + Text View
      'undo', 'redo', '|',
      'cut', 'copy', 'paste', '|',
      'bold', 'italic', 'underline', 'strikethrough', '|',
      'superscript', 'subscript', '|',
      'font', 'fontsize', 'brush', 'paragraph', '|', // Brush is text/bg color, Paragraph includes H1-H6 and Blockquote
      'align', 'ul', 'ol', '|',
      'outdent', 'indent', 'lineHeight', '|',
      'table', 'link', 'image', 'hr', 'symbol', '|',
      'eraser', 'copyformat', 'fullsize' // Eraser = clear formatting, Fullsize = fullscreen mode
    ],
  }), []);

  return (
    <div style={{ borderRadius: '8px', overflow: 'hidden', border: '1px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}>
      <JoditEditor
        value={value}
        config={config as any}
        onBlur={newContent => onChange(newContent)} 
        onChange={() => {}} // Keep onChange empty to prevent cursor jump on every keystroke
      />
    </div>
  );
}
