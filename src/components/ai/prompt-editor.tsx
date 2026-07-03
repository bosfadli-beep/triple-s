"use client";

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Bold, Italic, List, ListOrdered, Braces } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PromptEditorProps {
  value: string;
  onChange: (val: string) => void;
  onVariableDetect?: (vars: string[]) => void;
}

export function PromptEditor({ value, onChange, onVariableDetect }: PromptEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
    ],
    content: value,
    onUpdate: ({ editor }) => {
      const text = editor.getText();
      onChange(text);

      if (onVariableDetect) {
        // Detect {{variable}} pattern
        const matches = text.match(/{{([^}]+)}}/g) || [];
        const vars = matches.map(m => m.replace(/[{}]/g, '').trim());
        const uniqueVars = Array.from(new Set(vars));
        onVariableDetect(uniqueVars);
      }
    },
    editorProps: {
      attributes: {
        class: 'prose prose-sm sm:prose-base focus:outline-none min-h-[250px] p-4 max-w-none font-mono text-sm',
      },
    },
  });

  if (!editor) return null;

  const insertVariable = () => {
    editor.chain().focus().insertContent('{{variable_name}}').run();
  };

  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm">
      <div className="flex flex-wrap items-center gap-1 p-1 border-b border-slate-200 bg-slate-50">
        <Button type="button" variant="ghost" size="sm" onClick={insertVariable} className="text-xs h-8">
          <Braces className="w-3 h-3 mr-1" /> Insert Variable
        </Button>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}