"use client";

import { useState, useEffect } from "react";
import { Search, X, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { QuestionBankItem } from "@/lib/services/myexam-service";
import { MockMyExamService } from "@/lib/services/mock-myexam-service";

interface QuestionPickerModalProps {
  packageId: string;
  onClose: () => void;
  onQuestionsAdded: () => void;
  existingQuestionIds: string[];
}

export default function QuestionPickerModal({
  packageId,
  onClose,
  onQuestionsAdded,
  existingQuestionIds,
}: QuestionPickerModalProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [questions, setQuestions] = useState<QuestionBankItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    let isMounted = true;
    const fetchQuestions = async () => {
      setLoading(true);
      try {
        const data = await MockMyExamService.searchQuestionsForPicker(searchQuery, 50);
        if (isMounted) {
          setQuestions(data);
        }
      } catch (error) {
        console.error("Error searching questions:", error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    const debounce = setTimeout(fetchQuestions, 300);
    return () => {
      isMounted = false;
      clearTimeout(debounce);
    };
  }, [searchQuery]);

  const toggleSelection = (id: string) => {
    const newSelection = new Set(selectedIds);
    if (newSelection.has(id)) {
      newSelection.delete(id);
    } else {
      newSelection.add(id);
    }
    setSelectedIds(newSelection);
  };

  const handleAddSelected = async () => {
    if (selectedIds.size === 0) return;
    setSaving(true);

    try {
      const currentQuestions = await MockMyExamService.getPackageQuestions(packageId);

      let nextOrder = 1;
      if (currentQuestions && currentQuestions.length > 0) {
        nextOrder = currentQuestions[currentQuestions.length - 1].question_order + 1;
      }

      await MockMyExamService.addQuestionsToPackage(packageId, Array.from(selectedIds), nextOrder);

      onQuestionsAdded();
      onClose();
    } catch (error) {
      console.error("Failed to add questions:", error);
      alert("Failed to add questions");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl flex flex-col max-h-[90vh]">
        <div className="flex justify-between items-center p-6 border-b border-slate-200">
          <h2 className="text-xl font-semibold text-slate-800">Add Questions</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 border-b border-slate-200 bg-slate-50">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <Input
              type="text"
              placeholder="Search by title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-white"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="flex justify-center items-center h-32 text-slate-500">
              <Loader2 className="w-6 h-6 animate-spin mr-2" />
              Loading questions...
            </div>
          ) : questions.length === 0 ? (
            <div className="text-center text-slate-500 py-12">
              No questions found.
            </div>
          ) : (
            <div className="space-y-2">
              {questions.map((q) => {
                const isAlreadyAdded = existingQuestionIds.includes(q.id);
                const isSelected = selectedIds.has(q.id);

                return (
                  <div
                    key={q.id}
                    onClick={() => !isAlreadyAdded && toggleSelection(q.id)}
                    className={`flex items-start p-4 rounded-lg border transition-colors ${
                      isAlreadyAdded
                        ? "bg-slate-50 border-slate-200 opacity-60 cursor-not-allowed"
                        : isSelected
                        ? "bg-sd-primary/5 border-sd-primary cursor-pointer"
                        : "bg-white border-slate-200 hover:border-sd-primary/50 cursor-pointer"
                    }`}
                  >
                    <div className="flex-shrink-0 pt-1 mr-4">
                      <div
                        className={`w-5 h-5 rounded border flex items-center justify-center ${
                          isAlreadyAdded || isSelected
                            ? "bg-sd-primary border-sd-primary text-white"
                            : "border-slate-300"
                        }`}
                      >
                        {(isAlreadyAdded || isSelected) && <Check className="w-3.5 h-3.5" />}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium text-slate-900 truncate">
                        {q.title || "Untitled Question"}
                      </h4>
                      <div
                        className="text-sm text-slate-600 mt-1 line-clamp-2"
                        dangerouslySetInnerHTML={{ __html: q.question_text }}
                      />
                      <div className="flex gap-2 mt-2">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-800">
                          {q.question_type}
                        </span>
                        {q.difficulty && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700">
                            {q.difficulty}
                          </span>
                        )}
                        {isAlreadyAdded && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-50 text-green-700">
                            Already Added
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-between items-center rounded-b-lg">
          <span className="text-sm text-slate-600">
            {selectedIds.size} question(s) selected
          </span>
          <div className="space-x-3">
            <Button variant="outline" onClick={onClose} disabled={saving}>
              Cancel
            </Button>
            <Button
              className="bg-sd-primary text-white hover:bg-sd-primary/90"
              onClick={handleAddSelected}
              disabled={selectedIds.size === 0 || saving}
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Adding...
                </>
              ) : (
                `Add ${selectedIds.size} Questions`
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
