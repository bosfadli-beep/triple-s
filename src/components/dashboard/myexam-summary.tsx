"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GraduationCap, FileText, BarChart3, Loader2 } from "lucide-react";

export default function MyExamSummary() {
  const [stats, setStats] = useState({
    activeSessions: 0,
    avgScore: "—",
    completedAttempts: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [activeSesRes, attemptsRes] = await Promise.all([
          supabase
            .from("exam_sessions")
            .select("*", { count: "exact", head: true })
            .eq("is_active", true),
          supabase
            .from("exam_attempts")
            .select("score, status")
            .eq("status", "submitted"),
        ]);

        const activeSessions = activeSesRes.count ?? 0;
        const completedAttempts = attemptsRes.data?.length ?? 0;

        let avgScore = "—";
        if (completedAttempts > 0) {
          const scores = (attemptsRes.data ?? [])
            .map((a: { score: number | null }) => a.score)
            .filter((s): s is number => s !== null);
          if (scores.length > 0) {
            const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
            avgScore = mean.toFixed(1);
          }
        }

        setStats({ activeSessions, avgScore, completedAttempts });
      } catch (err) {
        console.error("Error loading myexam stats", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <Card className="border-0 shadow-sm border-t-4 border-t-purple-500">
      <CardHeader className="pb-4 border-b border-slate-100">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-purple-500" />
          MyExam Summary
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {loading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-5 h-5 animate-spin text-purple-500" />
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            <div className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-900">Active Sessions</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Currently open</p>
                </div>
              </div>
              <span className="bg-purple-100 text-purple-700 text-xs font-bold px-2 py-1 rounded">
                {stats.activeSessions}
              </span>
            </div>
            <div className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center">
                  <BarChart3 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-900">Average Score</h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {stats.completedAttempts} submitted attempt{stats.completedAttempts !== 1 ? "s" : ""}
                  </p>
                </div>
              </div>
              <span className="text-sm font-bold text-slate-900">{stats.avgScore}</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
