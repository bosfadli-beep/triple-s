"use client";

import { RichEditor } from "./rich-editor";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Trash2, Plus, GripVertical } from "lucide-react";

export type QuestionOption = {
  id: string;
  content: string;
  is_correct: boolean;
};

export type QuestionData = {
  id: string;
  content: string;
  type: string;
  difficulty: string;
  points: number;
  options: QuestionOption[];
};

export function QuestionForm({
  question,
  onUpdate,
  onRemove
}: {
  question: QuestionData;
  onUpdate: (key: string, val: unknown) => void;
  onRemove: () => void;
}) {

  const addOption = () => {
    const newOptions = [...question.options, { id: Date.now().toString(), content: "", is_correct: false }];
    onUpdate("options", newOptions);
  };

  const updateOption = (id: string, content: string) => {
    const newOptions = question.options.map(o => o.id === id ? { ...o, content } : o);
    onUpdate("options", newOptions);
  };

  const setCorrectOption = (id: string) => {
    const newOptions = question.options.map(o => ({ ...o, is_correct: o.id === id }));
    onUpdate("options", newOptions);
  };

  const removeOption = (id: string) => {
    const newOptions = question.options.filter(o => o.id !== id);
    onUpdate("options", newOptions);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start gap-4">
        <div className="flex-1 space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="space-y-1.5 flex-1">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Question Type</label>
              <select
                value={question.type}
                onChange={(e) => onUpdate('type', e.target.value)}
                className="w-full h-9 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sd-primary text-slate-700"
              >
                <option value="Multiple Choice">Multiple Choice</option>
                <option value="Essay">Essay</option>
              </select>
            </div>
            <div className="space-y-1.5 flex-1">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Difficulty</label>
              <select
                value={question.difficulty}
                onChange={(e) => onUpdate('difficulty', e.target.value)}
                className="w-full h-9 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sd-primary text-slate-700"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
            <div className="space-y-1.5 w-32">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Points</label>
              <Input
                type="number"
                value={question.points}
                onChange={(e) => onUpdate('points', parseInt(e.target.value))}
                className="h-9 bg-slate-50"
              />
            </div>
          </div>
        </div>
        <Button onClick={onRemove} variant="ghost" size="icon" className="text-red-500 hover:text-red-700 hover:bg-red-50 shrink-0">
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Question Content</label>
        <RichEditor
          value={question.content}
          onChange={(val) => onUpdate('content', val)}
        />
      </div>

      {question.type === "Multiple Choice" && (
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Answer Options</label>
            <Button type="button" onClick={addOption} variant="outline" size="sm" className="h-7 text-xs bg-white">
              <Plus className="w-3 h-3 mr-1" /> Add Option
            </Button>
          </div>

          <div className="space-y-2">
            {question.options.map((opt, i) => (
              <div key={opt.id} className={`flex items-start gap-2 p-2 rounded-lg border ${opt.is_correct ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-50 border-slate-200'}`}>
                <div className="pt-2 cursor-move text-slate-400 hover:text-slate-600">
                  <GripVertical className="w-4 h-4" />
                </div>
                <div className="pt-2">
                  <input
                    type="radio"
                    name={`correct-${question.id}`}
                    checked={opt.is_correct}
                    onChange={() => setCorrectOption(opt.id)}
                    className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 mt-1 cursor-pointer"
                  />
                </div>
                <div className="flex-1">
                  <Input
                    value={opt.content}
                    onChange={(e) => updateOption(opt.id, e.target.value)}
                    placeholder={`Option ${i + 1}`}
                    className={`h-9 bg-white ${opt.is_correct ? 'border-emerald-200 focus-visible:ring-emerald-500' : ''}`}
                  />
                </div>
                <Button type="button" onClick={() => removeOption(opt.id)} variant="ghost" size="icon" className="h-9 w-9 text-slate-400 hover:text-red-500">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
            {question.options.length === 0 && (
              <div className="text-sm text-center text-slate-500 py-4 border border-dashed rounded-lg bg-slate-50">
                No options added yet. Click &quot;Add Option&quot;.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
