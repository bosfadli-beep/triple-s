"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AppLayout from "@/components/layout/app-layout";
import { supabase } from "@/lib/supabase-client";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, FileText, Loader2, CheckCircle, PlayCircle } from "lucide-react";

type ExamSessionCard = {
  session_id: string;
  session_name: string;
  session_type: string;
  start_at: string | null;
  end_at: string | null;
  package_title: string;
  duration_minutes: number;
  attempt_status: "not_started" | "in_progress" | "submitted" | "results_published" | null;
  score: number | null;
};

export default function StudentMyExamsPage() {
  const router = useRouter();
  const [exams, setExams] = useState<ExamSessionCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let isMounted = true;
    const init = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) { router.replace("/"); return; }

      // Get student_id linked to this auth user
      const { data: studentAccount } = await supabase
        .from("student_accounts")
        .select("student_id")
        .eq("profile_id", user.id)
        .maybeSingle();

      const studentId = studentAccount?.student_id ?? user.id;

      // Get all sessions this student is assigned to (active only)
      const { data: assignments, error: assignErr } = await supabase
        .from("exam_session_students")
        .select("exam_session_id")
        .eq("student_id", studentId);

      if (assignErr || !assignments) {
        if (isMounted) { setErrorMsg(assignErr?.message ?? "Failed to load exams"); setLoading(false); }
        return;
      }

      if (assignments.length === 0) {
        if (isMounted) { setExams([]); setLoading(false); }
        return;
      }

      const sessionIds = assignments.map((a: { exam_session_id: string }) => a.exam_session_id);

      // Load session details
      const { data: sessions } = await supabase
        .from("exam_sessions")
        .select(`
          id, session_name, session_type, start_at, end_at,
          exam_packages ( title, duration_minutes )
        `)
        .in("id", sessionIds)
        .eq("is_active", true);

      // Load attempts for this student
      const { data: attempts } = await supabase
        .from("exam_attempts")
        .select("exam_session_id, status, score")
        .eq("student_id", studentId)
        .in("exam_session_id", sessionIds);

      const attemptMap: Record<string, { status: string; score: number | null }> = {};
      (attempts ?? []).forEach((a: { exam_session_id: string; status: string; score: number | null }) => {
        attemptMap[a.exam_session_id] = { status: a.status, score: a.score };
      });

      if (!isMounted) return;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const cards: ExamSessionCard[] = (sessions ?? []).map((s: any) => ({
        session_id: s.id,
        session_name: s.session_name,
        session_type: s.session_type,
        start_at: s.start_at,
        end_at: s.end_at,
        package_title: s.exam_packages?.title ?? "—",
        duration_minutes: s.exam_packages?.duration_minutes ?? 90,
        attempt_status: (attemptMap[s.id]?.status as ExamSessionCard["attempt_status"]) ?? null,
        score: attemptMap[s.id]?.score ?? null,
      }));

      setExams(cards);
      setLoading(false);
    };
    init();
    return () => { isMounted = false; };
  }, [router]);

  const fmt = (dt: string | null) =>
    dt
      ? new Date(dt).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })
      : "—";

  const statusConfig: Record<
    string,
    { label: string; color: string; icon: React.ElementType }
  > = {
    not_started: { label: "Not Started", color: "bg-slate-100 text-slate-600", icon: Clock },
    in_progress: { label: "In Progress", color: "bg-amber-100 text-amber-700", icon: PlayCircle },
    submitted: { label: "Submitted", color: "bg-blue-100 text-blue-700", icon: CheckCircle },
    results_published: { label: "Results Published", color: "bg-emerald-100 text-emerald-700", icon: CheckCircle },
  };

  return (
    <AppLayout>
      <PageContainer>
        <PageHeader
          title="My Exams"
          description="View and take your assigned online exams."
          breadcrumbs={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "My Exams" },
          ]}
        />

        {errorMsg && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg border border-red-100 text-sm">
            {errorMsg}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-sd-primary" />
          </div>
        ) : exams.length === 0 ? (
          <Card className="border-0 shadow-sm">
            <CardContent className="py-20 text-center">
              <FileText className="w-14 h-14 text-slate-200 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-700 mb-1">
                No Active Exams
              </h3>
              <p className="text-sm text-slate-400">
                You have no active exam sessions assigned to you right now.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {exams.map((exam) => {
              const status = exam.attempt_status ?? "not_started";
              const cfg = statusConfig[status] ?? statusConfig.not_started;
              const canStart = status === "not_started" || status === "in_progress";
              const isSubmitted = status === "submitted" || status === "results_published";

              return (
                <Card
                  key={exam.session_id}
                  className="border-0 shadow-sm hover:shadow-md transition-shadow flex flex-col"
                  data-testid={`exam-card-${exam.session_id}`}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-base font-semibold text-slate-900 truncate">
                          {exam.package_title}
                        </CardTitle>
                        <CardDescription className="text-xs mt-0.5 truncate">
                          {exam.session_name} &mdash; {exam.session_type}
                        </CardDescription>
                      </div>
                      <span
                        className={`shrink-0 inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${cfg.color}`}
                      >
                        <cfg.icon className="w-3 h-3" />
                        {cfg.label}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="flex-1 space-y-3">
                    <div className="grid grid-cols-2 gap-2 text-xs text-slate-500">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-medium uppercase tracking-wider text-slate-400">
                          Start
                        </span>
                        <span className="text-slate-700 font-medium">
                          {fmt(exam.start_at)}
                        </span>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <span className="font-medium uppercase tracking-wider text-slate-400">
                          End
                        </span>
                        <span className="text-slate-700 font-medium">
                          {fmt(exam.end_at)}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 border-t border-slate-100 pt-3">
                      <Clock className="w-3.5 h-3.5" />
                      Duration: <span className="font-medium text-slate-700">{exam.duration_minutes} min</span>
                    </div>

                    {isSubmitted && exam.score !== null && (
                      <div className="bg-slate-50 rounded-lg p-3 text-center">
                        <p className="text-xs text-slate-500 mb-0.5">Your Score</p>
                        <p className="text-2xl font-bold text-sd-primary">{exam.score}</p>
                        {status === "results_published" && (
                          <Badge className="mt-1 bg-emerald-100 text-emerald-700 text-xs border-emerald-200">
                            Results Published
                          </Badge>
                        )}
                      </div>
                    )}

                    <Button
                      onClick={() => router.push(`/myexam/student/exam/${exam.session_id}`)}
                      disabled={isSubmitted}
                      className={`w-full ${
                        canStart
                          ? "bg-sd-primary hover:bg-sd-primary/90 text-white"
                          : "bg-slate-100 text-slate-400 cursor-not-allowed"
                      }`}
                      data-testid={`start-exam-btn-${exam.session_id}`}
                    >
                      {status === "in_progress"
                        ? "Continue Exam"
                        : isSubmitted
                        ? "Exam Submitted"
                        : "Start Exam"}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </PageContainer>
    </AppLayout>
  );
}
