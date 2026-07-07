"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import AppLayout from "@/components/layout/app-layout";
import { supabase } from "@/lib/supabase-client";
import {
  ChevronLeft,
  Save,
  CheckCircle,
  Loader2,
  Users,
  FileText,
  AlertCircle,
  PenLine,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

type EssayAnswer = {
  id: string;
  question_id: string;
  question_text: string;
  question_title: string;
  answer_text: string | null;
  teacher_score: number | null;
  teacher_feedback: string | null;
  max_points: number;
};

type AttemptRecord = {
  attempt_id: string;
  student_id: string;
  student_full_name: string;
  student_nis: string;
  mc_score: number;
  status: string;
  submitted_at: string | null;
  essay_answers: EssayAnswer[];
  saving: boolean;
  saved: boolean;
};

type SessionInfo = {
  id: string;
  session_name: string;
  session_type: string;
  exam_package_id: string;
  package_title: string;
};

export default function EssayReviewPage() {
  const { id: sessionId } = useParams() as { id: string };
  const router = useRouter();

  const [sessionInfo, setSessionInfo] = useState<SessionInfo | null>(null);
  const [attempts, setAttempts] = useState<AttemptRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [publishedAll, setPublishedAll] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      setLoading(true);
      setErrorMsg("");

      try {
        const { data: sessionData, error: sesErr } = await supabase
          .from("exam_sessions")
          .select("id, session_name, session_type, exam_package_id, exam_packages (id, title)")
          .eq("id", sessionId)
          .single();

        if (!isMounted) return;
        if (sesErr || !sessionData) throw new Error("Session not found.");
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const pkgAny = (sessionData as any).exam_packages;
        setSessionInfo({
          id: sessionData.id,
          session_name: sessionData.session_name,
          session_type: sessionData.session_type,
          exam_package_id: sessionData.exam_package_id,
          package_title: pkgAny?.title ?? "—",
        });

        const packageId = sessionData.exam_package_id;

        const { data: pkgQs } = await supabase
          .from("exam_package_questions")
          .select("question_id, points")
          .eq("exam_package_id", packageId);

        const pointsMap: Record<string, number> = {};
        (pkgQs ?? []).forEach((pq: { question_id: string; points: number }) => {
          pointsMap[pq.question_id] = pq.points;
        });

        const { data: attemptsRaw, error: attErr } = await supabase
          .from("exam_attempts")
          .select("id, student_id, score, status, submitted_at")
          .eq("exam_session_id", sessionId)
          .order("submitted_at", { ascending: true });

        if (!isMounted) return;
        if (attErr) throw new Error(attErr.message);
        if (!attemptsRaw || attemptsRaw.length === 0) {
          setAttempts([]);
          setLoading(false);
          return;
        }

        const attemptIds = attemptsRaw.map((a: { id: string }) => a.id);
        const studentIds = attemptsRaw.map((a: { student_id: string }) => a.student_id);

        const { data: studentsData } = await supabase
          .from("students")
          .select("id, full_name, nis")
          .in("id", studentIds);

        const studentMap: Record<string, { full_name: string; nis: string }> = {};
        (studentsData ?? []).forEach((s: { id: string; full_name: string; nis: string }) => {
          studentMap[s.id] = { full_name: s.full_name, nis: s.nis };
        });

        const { data: answersRaw } = await supabase
          .from("exam_answers")
          .select(`
            id, attempt_id, question_id, answer_text, teacher_score, teacher_feedback,
            question_banks ( id, title, question_text, question_type )
          `)
          .in("attempt_id", attemptIds);

        const builtAttempts: AttemptRecord[] = attemptsRaw.map((a: {
          id: string;
          student_id: string;
          score: number;
          status: string;
          submitted_at: string | null;
        }) => {
          const student = studentMap[a.student_id] ?? { full_name: "Unknown", nis: "—" };

          const essayAnswers: EssayAnswer[] = (answersRaw ?? [])
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .filter((ans: any) => ans.attempt_id === a.id && ans.question_banks?.question_type === "essay")
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .map((ans: any) => ({
              id: ans.id,
              question_id: ans.question_id,
              question_title: ans.question_banks?.title ?? "Essay Question",
              question_text: ans.question_banks?.question_text ?? "",
              answer_text: ans.answer_text ?? null,
              teacher_score: ans.teacher_score ?? null,
              teacher_feedback: ans.teacher_feedback ?? null,
              max_points: pointsMap[ans.question_id] ?? 0,
            }));

          return {
            attempt_id: a.id,
            student_id: a.student_id,
            student_full_name: student.full_name,
            student_nis: student.nis,
            mc_score: a.score ?? 0,
            status: a.status,
            submitted_at: a.submitted_at,
            essay_answers: essayAnswers,
            saving: false,
            saved: false,
          };
        });

        if (!isMounted) return;
        const allPublished = builtAttempts.every((a) => a.status === "results_published");
        setPublishedAll(allPublished);
        setAttempts(builtAttempts);
      } catch (err) {
        if (isMounted) setErrorMsg((err as Error).message);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchData();
    return () => { isMounted = false; };
  }, [sessionId]);

  const updateLocalEssay = (
    attemptId: string,
    answerId: string,
    field: "teacher_score" | "teacher_feedback",
    value: string | number | null
  ) => {
    setAttempts((prev) =>
      prev.map((a) =>
        a.attempt_id === attemptId
          ? {
              ...a,
              saved: false,
              essay_answers: a.essay_answers.map((ea) =>
                ea.id === answerId ? { ...ea, [field]: value } : ea
              ),
            }
          : a
      )
    );
  };

  const saveStudentScores = async (attemptId: string) => {
    setAttempts((prev) =>
      prev.map((a) =>
        a.attempt_id === attemptId ? { ...a, saving: true } : a
      )
    );

    const attempt = attempts.find((a) => a.attempt_id === attemptId);
    if (!attempt) return;

    try {
      // Save each essay answer score/feedback
      for (const ea of attempt.essay_answers) {
        const { error } = await supabase
          .from("exam_answers")
          .update({
            teacher_score: ea.teacher_score,
            teacher_feedback: ea.teacher_feedback ?? null,
          })
          .eq("id", ea.id);
        if (error) throw new Error(error.message);
      }

      setAttempts((prev) =>
        prev.map((a) =>
          a.attempt_id === attemptId ? { ...a, saving: false, saved: true } : a
        )
      );
    } catch (err) {
      setErrorMsg((err as Error).message);
      setAttempts((prev) =>
        prev.map((a) =>
          a.attempt_id === attemptId ? { ...a, saving: false } : a
        )
      );
    }
  };

  const publishAllResults = async () => {
    setPublishing(true);
    setErrorMsg("");
    try {
      const { error } = await supabase
        .from("exam_attempts")
        .update({ status: "results_published" })
        .eq("exam_session_id", sessionId);

      if (error) throw new Error(error.message);

      setAttempts((prev) =>
        prev.map((a) => ({ ...a, status: "results_published" }))
      );
      setPublishedAll(true);
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setPublishing(false);
    }
  };

  const fmt = (dt: string | null) =>
    dt
      ? new Date(dt).toLocaleString("id-ID", {
          dateStyle: "short",
          timeStyle: "short",
        })
      : "—";

  const submittedCount = attempts.filter(
    (a) => a.status === "submitted" || a.status === "results_published"
  ).length;
  const withEssays = attempts.filter((a) => a.essay_answers.length > 0).length;
  const totalEssayAnswers = attempts.reduce(
    (s, a) => s + a.essay_answers.length,
    0
  );
  const gradedEssays = attempts.reduce(
    (s, a) =>
      s + a.essay_answers.filter((ea) => ea.teacher_score !== null).length,
    0
  );

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="icon"
              onClick={() => router.back()}
              className="h-9 w-9 bg-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                Essay Review
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                {sessionInfo?.session_name} &mdash; {sessionInfo?.package_title}
              </p>
            </div>
          </div>
          <Button
            onClick={publishAllResults}
            disabled={publishing || publishedAll || attempts.length === 0}
            className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
            data-testid="publish-results-btn"
          >
            {publishing ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <CheckCircle className="w-4 h-4 mr-2" />
            )}
            {publishedAll ? "Results Published" : "Publish All Results"}
          </Button>
        </div>

        {errorMsg && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg border border-red-100 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {errorMsg}
          </div>
        )}

        {publishedAll && (
          <div className="bg-emerald-50 text-emerald-700 p-4 rounded-lg border border-emerald-100 text-sm flex items-center gap-2">
            <CheckCircle className="w-4 h-4 shrink-0" />
            Results have been published to all students.
          </div>
        )}

        {/* Stats bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Total Students", value: attempts.length, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
            { label: "Submitted", value: submittedCount, icon: CheckCircle, color: "text-emerald-600", bg: "bg-emerald-50" },
            { label: "With Essays", value: withEssays, icon: FileText, color: "text-amber-600", bg: "bg-amber-50" },
            {
              label: "Essays Graded",
              value: `${gradedEssays}/${totalEssayAnswers}`,
              icon: PenLine,
              color: "text-purple-600",
              bg: "bg-purple-50",
            },
          ].map((stat) => (
            <Card key={stat.label} className="border-0 shadow-sm">
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${stat.bg}`}>
                  <stat.icon className={`w-4 h-4 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-xs text-slate-500">{stat.label}</p>
                  <p className="text-lg font-bold text-slate-900">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Attempts list */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-sd-primary" />
          </div>
        ) : attempts.length === 0 ? (
          <Card className="border-0 shadow-sm">
            <CardContent className="py-16 text-center">
              <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-700 mb-1">
                No attempts yet
              </h3>
              <p className="text-sm text-slate-400">
                Students have not started this exam session.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {attempts.map((attempt) => (
              <Card
                key={attempt.attempt_id}
                className="border-0 shadow-sm"
                data-testid={`attempt-card-${attempt.student_nis}`}
              >
                <CardHeader className="pb-3 border-b border-slate-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-base font-semibold text-slate-900">
                        {attempt.student_full_name}
                      </CardTitle>
                      <CardDescription className="text-xs mt-0.5">
                        NIS: {attempt.student_nis} &bull; Submitted:{" "}
                        {fmt(attempt.submitted_at)} &bull; MC Score:{" "}
                        <span className="font-medium text-slate-700">
                          {attempt.mc_score}
                        </span>
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          attempt.status === "results_published"
                            ? "default"
                            : attempt.status === "submitted"
                            ? "secondary"
                            : "outline"
                        }
                        className={
                          attempt.status === "results_published"
                            ? "bg-emerald-100 text-emerald-700 border-emerald-200"
                            : ""
                        }
                      >
                        {attempt.status === "results_published"
                          ? "Published"
                          : attempt.status === "submitted"
                          ? "Submitted"
                          : attempt.status}
                      </Badge>
                      {attempt.essay_answers.length > 0 && (
                        <Button
                          size="sm"
                          onClick={() => saveStudentScores(attempt.attempt_id)}
                          disabled={attempt.saving}
                          className="h-8 text-xs bg-sd-primary hover:bg-sd-primary/90 text-white"
                          data-testid={`save-scores-btn-${attempt.student_nis}`}
                        >
                          {attempt.saving ? (
                            <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                          ) : attempt.saved ? (
                            <CheckCircle className="w-3 h-3 mr-1" />
                          ) : (
                            <Save className="w-3 h-3 mr-1" />
                          )}
                          {attempt.saved ? "Saved" : "Save Scores"}
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="p-0">
                  {attempt.essay_answers.length === 0 ? (
                    <div className="px-6 py-4 text-sm text-slate-400">
                      No essay questions in this attempt.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {attempt.essay_answers.map((ea, idx) => (
                        <div
                          key={ea.id}
                          className="p-6 space-y-3"
                          data-testid={`essay-answer-${ea.id}`}
                        >
                          <div>
                            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                              Essay {idx + 1} &mdash; Max {ea.max_points} pts
                            </p>
                            <p className="text-sm font-medium text-slate-800">
                              {ea.question_text || ea.question_title}
                            </p>
                          </div>

                          <div className="bg-slate-50 rounded-lg p-4 text-sm text-slate-700 border border-slate-100 min-h-[80px]">
                            {ea.answer_text ? (
                              ea.answer_text
                            ) : (
                              <span className="text-slate-400 italic">
                                Student did not answer this question.
                              </span>
                            )}
                          </div>

                          <Separator />

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <label className="text-xs font-medium text-slate-600 block mb-1">
                                Score (max {ea.max_points})
                              </label>
                              <input
                                type="number"
                                min={0}
                                max={ea.max_points}
                                step={0.5}
                                value={ea.teacher_score ?? ""}
                                onChange={(e) =>
                                  updateLocalEssay(
                                    attempt.attempt_id,
                                    ea.id,
                                    "teacher_score",
                                    e.target.value === ""
                                      ? null
                                      : parseFloat(e.target.value)
                                  )
                                }
                                placeholder="Enter score..."
                                data-testid={`score-input-${ea.id}`}
                                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sd-primary/20 focus:border-sd-primary"
                              />
                            </div>
                            <div className="md:col-span-2">
                              <label className="text-xs font-medium text-slate-600 block mb-1">
                                Feedback (Optional)
                              </label>
                              <textarea
                                rows={2}
                                value={ea.teacher_feedback ?? ""}
                                onChange={(e) =>
                                  updateLocalEssay(
                                    attempt.attempt_id,
                                    ea.id,
                                    "teacher_feedback",
                                    e.target.value
                                  )
                                }
                                placeholder="Write feedback for this student..."
                                data-testid={`feedback-input-${ea.id}`}
                                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-sd-primary/20 focus:border-sd-primary resize-none"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
