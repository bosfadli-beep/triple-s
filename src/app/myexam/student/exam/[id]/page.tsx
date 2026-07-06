"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { PageContainer } from "@/components/shared/page-container";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { supabase } from "@/lib/supabase-client";
import { Loader2, CheckCircle, Clock } from "lucide-react";

type QuestionOption = { id: string; option_label: string; option_text: string; is_correct: boolean };
type Question = {
  id: string;
  title: string;
  question_text: string;
  question_type: string;
  points: number;
  question_order: number;
  options: QuestionOption[];
};

type ExamSession = {
  id: string;
  session_name: string;
  session_type: string;
  start_at: string | null;
  end_at: string | null;
  exam_packages: {
    id: string;
    title: string;
    duration_minutes: number;
    randomize_questions: boolean;
    randomize_options: boolean;
    show_result_after_submit: boolean;
  } | null;
};

export default function StudentExamPage() {
  const { id: sessionId } = useParams() as { id: string };
  const router = useRouter();

  const [examState, setExamState] = useState<"loading" | "unauthorized" | "landing" | "active" | "submitted">("loading");
  const [session, setSession] = useState<ExamSession | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [essayAnswers, setEssayAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [studentId, setStudentId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [score, setScore] = useState<number | null>(null);

  // Load session + verify assignment
  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.replace("/"); return; }

      // Get student linked to this profile via student_accounts
      const { data: studentAccount } = await supabase
        .from("student_accounts")
        .select("student_id")
        .eq("profile_id", user.id)
        .maybeSingle();

      const sid = studentAccount?.student_id ?? user.id;
      setStudentId(sid);

      // Load session
      const { data: sessionData, error: sesErr } = await supabase
        .from("exam_sessions")
        .select(`
          id, session_name, session_type, start_at, end_at,
          exam_packages ( id, title, duration_minutes, randomize_questions, randomize_options, show_result_after_submit )
        `)
        .eq("id", sessionId)
        .single();

      if (sesErr || !sessionData) { setErrorMsg("Exam session not found."); setExamState("unauthorized"); return; }
      setSession(sessionData as unknown as ExamSession);

      // Check assignment
      const { data: assignment } = await supabase
        .from("exam_session_students")
        .select("id")
        .eq("exam_session_id", sessionId)
        .eq("student_id", sid)
        .maybeSingle();

      if (!assignment) { setErrorMsg("You are not assigned to this exam session."); setExamState("unauthorized"); return; }

      // Check existing attempt
      const { data: existingAttempt } = await supabase
        .from("exam_attempts")
        .select("id, status, score")
        .eq("exam_session_id", sessionId)
        .eq("student_id", sid)
        .maybeSingle();

      if (existingAttempt?.status === "submitted") {
        setScore(existingAttempt.score);
        setAttemptId(existingAttempt.id);
        setExamState("submitted");
        return;
      }

      if (existingAttempt) {
        setAttemptId(existingAttempt.id);
        // Load existing answers
        const { data: existingAnswers } = await supabase
          .from("exam_answers")
          .select("question_id, selected_option_id, answer_text")
          .eq("attempt_id", existingAttempt.id);
        if (existingAnswers) {
          const ans: Record<string, string> = {};
          const essays: Record<string, string> = {};
          existingAnswers.forEach(a => {
            if (a.selected_option_id) ans[a.question_id] = a.selected_option_id;
            if (a.answer_text) essays[a.question_id] = a.answer_text;
          });
          setAnswers(ans);
          setEssayAnswers(essays);
        }
      }

      // Load questions
      const pkg = (sessionData as unknown as ExamSession).exam_packages;
      if (!pkg) { setErrorMsg("No exam package linked."); setExamState("unauthorized"); return; }

      const { data: pkgQuestions, error: qErr } = await supabase
        .from("exam_package_questions")
        .select(`
          question_order, points,
          question_banks (
            id, title, question_text, question_type,
            question_options ( id, option_label, option_text, is_correct )
          )
        `)
        .eq("exam_package_id", pkg.id)
        .order("question_order");

      if (qErr || !pkgQuestions) { setErrorMsg("Failed to load questions."); setExamState("unauthorized"); return; }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const qs: Question[] = (pkgQuestions as any[]).map((pq) => ({
        id: pq.question_banks?.id,
        title: pq.question_banks?.title ?? "",
        question_text: pq.question_banks?.question_text ?? "",
        question_type: pq.question_banks?.question_type ?? "multiple_choice",
        points: pq.points,
        question_order: pq.question_order,
        options: pq.question_banks?.question_options ?? [],
      })).filter(q => q.id);

      if (pkg.randomize_questions) qs.sort(() => Math.random() - 0.5);
      setQuestions(qs);
      setTimeLeft((pkg.duration_minutes ?? 90) * 60);
      setExamState("landing");
    };
    init();
  }, [sessionId, router]);

  // Auto-submit when timer hits 0 — use ref so it doesn't need handleSubmit in dep array
  const submitRef = React.useRef<((auto: boolean) => Promise<void>) | null>(null);

  const handleSubmit = async (autoSubmit = false) => {
    if (!attemptId) return;
    // Score multiple choice
    let totalScore = 0;
    for (const q of questions) {
      if (q.question_type === "essay") continue;
      const selectedOptId = answers[q.id];
      if (!selectedOptId) continue;
      const opt = q.options.find(o => o.id === selectedOptId);
      if (opt?.is_correct) totalScore += q.points;
    }
    await supabase.from("exam_attempts").update({
      submitted_at: new Date().toISOString(),
      auto_submitted: autoSubmit,
      status: "submitted",
      score: totalScore,
    }).eq("id", attemptId);

    for (const q of questions.filter(q => q.question_type !== "essay")) {
      const selectedOptId = answers[q.id];
      if (!selectedOptId) continue;
      const opt = q.options.find(o => o.id === selectedOptId);
      await supabase.from("exam_answers").update({
        is_correct: opt?.is_correct ?? false,
        score: opt?.is_correct ? q.points : 0,
      }).eq("attempt_id", attemptId).eq("question_id", q.id);
    }

    setScore(totalScore);
    setExamState("submitted");
    localStorage.removeItem("student_exam_state");
  };

  React.useEffect(() => { submitRef.current = handleSubmit; });

  // Timer
  useEffect(() => {
    if (examState !== "active") return;
    if (timeLeft <= 0) { submitRef.current?.(true); return; }
    const t = setInterval(() => setTimeLeft(p => p - 1), 1000);
    return () => clearInterval(t);
  }, [examState, timeLeft]);

  // Auto-save answer to DB
  const saveAnswer = useCallback(async (questionId: string, optionId?: string, text?: string) => {
    if (!attemptId) return;
    const payload = {
      attempt_id: attemptId,
      question_id: questionId,
      selected_option_id: optionId ?? null,
      answer_text: text ?? null,
    };
    await supabase.from("exam_answers").upsert([payload], { onConflict: "attempt_id,question_id" });
  }, [attemptId]);

  const startExam = async () => {
    if (!studentId) return;
    let aid = attemptId;
    if (!aid) {
      const { data, error } = await supabase.from("exam_attempts").insert([{
        exam_session_id: sessionId,
        student_id: studentId,
        started_at: new Date().toISOString(),
        status: "in_progress",
        auto_submitted: false,
      }]).select("id").single();
      if (error) { setErrorMsg(`Failed to start exam: ${error.message}`); return; }
      aid = data.id;
      setAttemptId(aid);
    }
    setExamState("active");
  };

  const selectOption = (questionId: string, optionId: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: optionId }));
    saveAnswer(questionId, optionId, undefined);
  };

  const setEssayAnswer = (questionId: string, text: string) => {
    setEssayAnswers(prev => ({ ...prev, [questionId]: text }));
  };

  const saveEssay = (questionId: string, text: string) => {
    saveAnswer(questionId, undefined, text);
  };

  const fmtTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  const q = questions[currentQuestionIndex];
  const answered = Object.keys(answers).length + Object.keys(essayAnswers).length;
  const pkg = session?.exam_packages;

  // Loading state
  if (examState === "loading") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-sd-primary" />
      </div>
    );
  }

  // Unauthorized / error
  if (examState === "unauthorized") {
    return (
      <PageContainer>
        <Card className="max-w-lg mx-auto text-center py-12">
          <CardContent className="space-y-4">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
              <span className="text-2xl">⛔</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900">Access Denied</h2>
            <p className="text-slate-500">{errorMsg}</p>
            <Button onClick={() => router.back()} variant="outline">Go Back</Button>
          </CardContent>
        </Card>
      </PageContainer>
    );
  }

  // Submitted state
  if (examState === "submitted") {
    const totalPoints = questions.reduce((s, q) => s + (q.question_type !== "essay" ? q.points : 0), 0);
    return (
      <PageContainer>
        <Card className="max-w-xl mx-auto text-center py-12">
          <CardContent className="space-y-6">
            <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Exam Submitted!</h2>
            <p className="text-slate-500">{session?.session_name}</p>
            {pkg?.show_result_after_submit && score !== null && (
              <div className="bg-slate-50 rounded-xl p-6">
                <div className="text-4xl font-bold text-sd-primary mb-1">{score}</div>
                <div className="text-slate-500 text-sm">out of {totalPoints} points (objective only)</div>
                {questions.some(q => q.question_type === "essay") && (
                  <p className="text-xs text-slate-400 mt-2">Essay answers will be reviewed by the teacher.</p>
                )}
              </div>
            )}
            <Button onClick={() => router.push("/dashboard")} className="bg-sd-primary text-white hover:bg-sd-primary/90">
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </PageContainer>
    );
  }

  // Landing state
  if (examState === "landing") {
    return (
      <PageContainer>
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle>{pkg?.title ?? "Exam"}</CardTitle>
            <CardDescription>{session?.session_name} — {session?.session_type}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div className="flex flex-col space-y-1 bg-slate-50 p-4 rounded-xl">
                <span className="text-slate-500 text-xs font-medium uppercase tracking-wider">Duration</span>
                <span className="font-bold text-slate-900 text-lg">{pkg?.duration_minutes ?? 90} min</span>
              </div>
              <div className="flex flex-col space-y-1 bg-slate-50 p-4 rounded-xl">
                <span className="text-slate-500 text-xs font-medium uppercase tracking-wider">Questions</span>
                <span className="font-bold text-slate-900 text-lg">{questions.length}</span>
              </div>
              <div className="flex flex-col space-y-1 bg-slate-50 p-4 rounded-xl">
                <span className="text-slate-500 text-xs font-medium uppercase tracking-wider">Total Points</span>
                <span className="font-bold text-slate-900 text-lg">{questions.reduce((s, q) => s + q.points, 0)}</span>
              </div>
            </div>
            <Separator />
            <div>
              <h3 className="font-semibold mb-2 text-slate-800">Instructions</h3>
              <ul className="list-disc pl-5 space-y-1 text-sm text-slate-600">
                <li>Ensure a stable internet connection before starting.</li>
                <li>Once started, the timer runs continuously.</li>
                <li>Answers are auto-saved when you select an option or move questions.</li>
                <li>Essay answers are saved on blur. The timer auto-submits when it expires.</li>
                <li>Do not refresh the page unnecessarily.</li>
              </ul>
            </div>
          </CardContent>
          <CardFooter className="flex justify-end border-t pt-6">
            <Button onClick={startExam} size="lg" className="bg-sd-primary text-white hover:bg-sd-primary/90">
              Start Exam
            </Button>
          </CardFooter>
        </Card>
      </PageContainer>
    );
  }

  // Active exam state
  return (
    <PageContainer>
      <PageHeader title={pkg?.title ?? "Exam"} description={session?.session_name} breadcrumbs={[]} />
      <div className="flex gap-6 mt-4">
        {/* Main question area */}
        <div className="flex-1 space-y-4">
          {/* Timer bar */}
          <div className={`flex items-center gap-3 px-4 py-3 rounded-xl font-mono text-sm font-bold ${timeLeft < 300 ? "bg-red-50 text-red-700 border border-red-200" : "bg-slate-50 text-slate-700 border border-slate-200"}`}>
            <Clock className="w-4 h-4" />
            {fmtTime(timeLeft)} remaining
            <span className="ml-auto text-slate-400 font-normal text-xs">{answered}/{questions.length} answered</span>
          </div>

          {q && (
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3 border-b border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Question {currentQuestionIndex + 1} of {questions.length}</span>
                  <span className="text-xs font-semibold bg-sd-primary/10 text-sd-primary px-2 py-0.5 rounded-full">{q.points} pts</span>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <p className="text-slate-900 font-medium text-base mb-6 leading-relaxed">{q.question_text}</p>

                {q.question_type === "essay" ? (
                  <textarea
                    value={essayAnswers[q.id] ?? ""}
                    onChange={(e) => setEssayAnswer(q.id, e.target.value)}
                    onBlur={(e) => saveEssay(q.id, e.target.value)}
                    rows={6}
                    placeholder="Write your answer here..."
                    className="w-full border border-slate-200 rounded-lg p-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-sd-primary/20 focus:border-sd-primary resize-none"
                  />
                ) : (
                  <div className="space-y-3">
                    {q.options.map((opt) => {
                      const selected = answers[q.id] === opt.id;
                      return (
                        <button
                          key={opt.id}
                          onClick={() => selectOption(q.id, opt.id)}
                          className={`w-full flex items-center gap-3 p-4 rounded-xl border text-left text-sm transition-all ${
                            selected
                              ? "border-sd-primary bg-sd-primary/5 text-sd-primary font-medium"
                              : "border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700"
                          }`}
                        >
                          <span className={`w-7 h-7 rounded-full border flex items-center justify-center font-bold text-xs shrink-0 ${selected ? "border-sd-primary bg-sd-primary text-white" : "border-slate-300 bg-white text-slate-500"}`}>
                            {opt.option_label}
                          </span>
                          {opt.option_text}
                        </button>
                      );
                    })}
                  </div>
                )}
              </CardContent>
              <CardFooter className="border-t flex justify-between">
                <Button variant="outline" onClick={() => setCurrentQuestionIndex(i => Math.max(0, i - 1))} disabled={currentQuestionIndex === 0} className="text-sm">
                  Previous
                </Button>
                {currentQuestionIndex < questions.length - 1 ? (
                  <Button onClick={() => setCurrentQuestionIndex(i => i + 1)} className="bg-sd-primary text-white text-sm">
                    Next
                  </Button>
                ) : (
                  <Button onClick={() => handleSubmit(false)} className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm">
                    Submit Exam
                  </Button>
                )}
              </CardFooter>
            </Card>
          )}
        </div>

        {/* Sidebar: question grid */}
        <div className="w-64 shrink-0">
          <Card className="border-0 shadow-sm sticky top-4">
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-sm font-semibold text-slate-700">Question Navigator</CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <div className="grid grid-cols-5 gap-1.5 mb-4">
                {questions.map((qItem, idx) => {
                  const isAnswered = !!(answers[qItem.id] || essayAnswers[qItem.id]);
                  const isCurrent = idx === currentQuestionIndex;
                  return (
                    <button key={qItem.id} onClick={() => setCurrentQuestionIndex(idx)}
                      className={`w-9 h-9 rounded-lg text-xs font-semibold transition-colors ${
                        isCurrent ? "bg-sd-primary text-white shadow-sm"
                          : isAnswered ? "bg-sd-primary/10 text-sd-primary border border-sd-primary/20"
                          : "bg-white border border-slate-200 text-slate-500 hover:bg-slate-50"
                      }`}>
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
              <div className="text-xs text-slate-400 space-y-1 mb-4">
                <div className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-sd-primary inline-block" /> Current</div>
                <div className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-sd-primary/10 border border-sd-primary/20 inline-block" /> Answered</div>
                <div className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-white border border-slate-200 inline-block" /> Unanswered</div>
              </div>
              <Button onClick={() => handleSubmit(false)} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm">
                Submit Exam
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}
