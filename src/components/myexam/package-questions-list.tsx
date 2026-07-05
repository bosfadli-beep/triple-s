"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import QuestionPickerModal from "./question-picker-modal";
import { PackageQuestion } from "@/lib/services/myexam-service";
import { MockMyExamService } from "@/lib/services/mock-myexam-service";

interface PackageQuestionsListProps {
  packageId: string;
}

export default function PackageQuestionsList({ packageId }: PackageQuestionsListProps) {
  const [questions, setQuestions] = useState<PackageQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);
  const [totalPoints, setTotalPoints] = useState(0);

  const calculateTotalPoints = (items: PackageQuestion[]) => {
    const total = items.reduce((sum, item) => sum + Number(item.points), 0);
    setTotalPoints(total);
  };

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const data = await MockMyExamService.getPackageQuestions(packageId);
      setQuestions(data);
      calculateTotalPoints(data);
    } catch (error) {
      console.error("Error fetching package questions:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    const fetchQuestionsInitial = async () => {
      setLoading(true);
      try {
        const data = await MockMyExamService.getPackageQuestions(packageId);
        if (isMounted) {
          setQuestions(data);
          calculateTotalPoints(data);
        }
      } catch (error) {
         console.error("Error fetching package questions:", error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchQuestionsInitial();

    return () => {
      isMounted = false;
    };
  }, [packageId]);

  const handleUpdatePoints = async (id: string, newPoints: number) => {
    // Optimistic update
    const updated = questions.map((q) =>
      q.id === id ? { ...q, points: newPoints } : q
    );
    setQuestions(updated);
    calculateTotalPoints(updated);

    // Persist
    await MockMyExamService.updatePackageQuestionPoints(id, newPoints);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Remove this question from the package?")) return;

    // Optimistic update
    const updated = questions.filter((q) => q.id !== id);
    setQuestions(updated);
    calculateTotalPoints(updated);

    await MockMyExamService.deletePackageQuestion(id);
  };

  const moveQuestion = async (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === questions.length - 1)
    ) {
      return;
    }

    const newQuestions = [...questions];
    const swapIndex = direction === 'up' ? index - 1 : index + 1;

    // Swap items in array
    [newQuestions[index], newQuestions[swapIndex]] = [newQuestions[swapIndex], newQuestions[index]];

    // Update order values sequentially
    const updatedQuestions = newQuestions.map((q, i) => ({
      ...q,
      question_order: i + 1
    }));

    setQuestions(updatedQuestions);
  };

  const saveOrder = async () => {
    setSavingOrder(true);
    try {
      const updates = questions.map(q => ({
        id: q.id,
        question_order: q.question_order,
      }));

      await MockMyExamService.updatePackageQuestionsOrder(updates);

    } catch (error) {
      console.error("Error saving order:", error);
      alert("Failed to save new order");
      fetchQuestions(); // revert
    } finally {
      setSavingOrder(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end border-b border-slate-200 pb-4">
        <div className="flex gap-6">
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 min-w-[120px]">
            <div className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-1">
              Total Questions
            </div>
            <div className="text-2xl font-bold text-slate-800">
              {questions.length}
            </div>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 min-w-[120px]">
            <div className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-1">
              Total Points
            </div>
            <div className="text-2xl font-bold text-sd-primary">
              {totalPoints}
            </div>
          </div>
        </div>

        <div className="space-x-3">
          <Button
            variant="outline"
            onClick={saveOrder}
            disabled={savingOrder || questions.length === 0}
            className="shadow-sm"
          >
            {savingOrder ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            Save Order
          </Button>
          <Button
            onClick={() => setIsPickerOpen(true)}
            className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Questions
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
        </div>
      ) : questions.length === 0 ? (
        <div className="text-center py-16 bg-slate-50 rounded-lg border border-dashed border-slate-300">
          <h3 className="text-lg font-medium text-slate-900 mb-1">No questions yet</h3>
          <p className="text-slate-500 mb-4">Add questions from the question bank to build your exam.</p>
          <Button
            onClick={() => setIsPickerOpen(true)}
            className="bg-white text-slate-700 hover:bg-slate-50 border-slate-300"
            variant="outline"
          >
            <Plus className="w-4 h-4 mr-2" />
            Browse Question Bank
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {questions.map((q, index) => (
            <div
              key={q.id}
              className="group flex items-start gap-4 p-4 bg-white border border-slate-200 rounded-lg hover:border-slate-300 transition-colors shadow-sm"
            >
              <div className="flex flex-col items-center gap-1 text-slate-400 mt-2">
                <button
                  onClick={() => moveQuestion(index, 'up')}
                  disabled={index === 0}
                  className="hover:text-sd-primary disabled:opacity-30 disabled:hover:text-slate-400"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m18 15-6-6-6 6"/></svg>
                </button>
                <div className="font-mono text-xs font-medium text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                  {q.question_order}
                </div>
                <button
                  onClick={() => moveQuestion(index, 'down')}
                  disabled={index === questions.length - 1}
                  className="hover:text-sd-primary disabled:opacity-30 disabled:hover:text-slate-400"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                </button>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-800 border border-slate-200">
                    {q.question_banks?.question_type || "Unknown"}
                  </span>
                  <span className="text-sm font-semibold text-slate-700 truncate">
                    {q.question_banks?.title || "Untitled"}
                  </span>
                </div>
                <div
                  className="text-sm text-slate-600 line-clamp-2 prose prose-sm max-w-none"
                  dangerouslySetInnerHTML={{
                    __html: q.question_banks?.question_text || "",
                  }}
                />
              </div>

              <div className="flex items-center gap-4 border-l border-slate-100 pl-4 ml-2">
                <div className="flex flex-col items-end gap-1">
                  <label className="text-xs font-medium text-slate-500">Points</label>
                  <div className="flex items-center">
                    <Input
                      type="number"
                      min="0"
                      step="0.5"
                      value={q.points}
                      onChange={(e) => handleUpdatePoints(q.id, Number(e.target.value))}
                      className="w-20 h-8 text-right font-medium"
                    />
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(q.id)}
                  className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-2 rounded-md transition-colors h-9"
                  title="Remove from package"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {isPickerOpen && (
        <QuestionPickerModal
          packageId={packageId}
          onClose={() => setIsPickerOpen(false)}
          onQuestionsAdded={fetchQuestions}
          existingQuestionIds={questions.map((q) => q.question_id)}
        />
      )}
    </div>
  );
}
