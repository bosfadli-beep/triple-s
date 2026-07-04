"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GraduationCap, FileText, BarChart3 } from "lucide-react";

export default function MyExamSummary() {
  const examStats = {
    activeExams: 3,
    avgScore: "82.5",
    completedExams: 124
  };

  return (
    <Card className="border-0 shadow-sm border-t-4 border-t-purple-500">
      <CardHeader className="pb-4 border-b border-slate-100">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-purple-500" />
          MyExam Summary
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-slate-100">
          <div className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center">
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-900">Active Exams</h4>
                <p className="text-xs text-slate-500 mt-0.5">Currently running</p>
              </div>
            </div>
            <span className="bg-purple-100 text-purple-700 text-xs font-bold px-2 py-1 rounded">{examStats.activeExams}</span>
          </div>
          <div className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between">
             <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center">
                <BarChart3 className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-900">Average Score</h4>
                <p className="text-xs text-slate-500 mt-0.5">Across all exams</p>
              </div>
            </div>
            <span className="text-sm font-bold text-slate-900">{examStats.avgScore}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
