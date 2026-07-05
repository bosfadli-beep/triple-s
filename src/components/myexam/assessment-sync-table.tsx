"use client";

import { useState } from "react";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { FilterToolbar } from "@/components/shared/filter-toolbar";
import { Badge } from "@/components/ui/badge";
import { RefreshCw, CheckCircle, AlertTriangle } from "lucide-react";
import { toastService } from "@/lib/errors/toast-service";
import { AuditService } from "@/lib/audit/audit-service";

// Mock data based on exam_packages and assessments
const MOCK_DATA = [
  {
    id: "ep-1",
    examTitle: "Midterm Mathematics Grade 4",
    status: "Ready",
    studentCount: 30,
    averageScore: 85.5,
    assessmentMatch: "Mathematics Midterm (4A)",
    lastSync: null,
  },
  {
    id: "ep-2",
    examTitle: "Final Science Grade 5",
    status: "Synced",
    studentCount: 28,
    averageScore: 78.2,
    assessmentMatch: "Science Final Exam (5B)",
    lastSync: "2023-11-15T10:30:00Z",
  },
  {
    id: "ep-3",
    examTitle: "English Pop Quiz",
    status: "Mismatch",
    studentCount: 25,
    averageScore: 92.0,
    assessmentMatch: "",
    lastSync: null,
  }
];

export default function AssessmentSyncTable() {
  const [data, setData] = useState(MOCK_DATA);
  const [isSyncing, setIsSyncing] = useState<string | null>(null);


  const handleSync = async (examId: string) => {
    setIsSyncing(examId);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Update local state
    setData(prev => prev.map(item =>
      item.id === examId
        ? { ...item, status: "Synced", lastSync: new Date().toISOString() }
        : item
    ));



    // Audit Log
    const exam = data.find(e => e.id === examId);
    AuditService.logMyExam('user-id', 'CREATE', `Synced exam ${exam?.examTitle} to assessment`, examId, { assessmentId: 'mock-assessment-id' });

    toastService.success(
      `Exam scores have been synced to the gradebook.`, "Sync Successful");


    setIsSyncing(null);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Ready":
        return <Badge variant="outline" className="text-blue-600 bg-blue-50 border-blue-200"><CheckCircle className="w-3 h-3 mr-1" /> Ready</Badge>;
      case "Synced":
        return <Badge variant="outline" className="text-emerald-600 bg-emerald-50 border-emerald-200"><CheckCircle className="w-3 h-3 mr-1" /> Synced</Badge>;
      case "Mismatch":
        return <Badge variant="outline" className="text-amber-600 bg-amber-50 border-amber-200"><AlertTriangle className="w-3 h-3 mr-1" /> No Mapping</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="bg-white rounded-lg border shadow-sm">
      <FilterToolbar
        searchPlaceholder="Search exams..." searchValue="" onSearchChange={() => {}}
      />
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Exam Title</TableHead>
              <TableHead>Assessment Mapping</TableHead>
              <TableHead className="text-center">Students</TableHead>
              <TableHead className="text-center">Avg Score</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((exam) => (
              <TableRow key={exam.id}>
                <TableCell className="font-medium text-slate-900">{exam.examTitle}</TableCell>
                <TableCell className="text-slate-600">
                  {exam.assessmentMatch ? exam.assessmentMatch : <span className="text-slate-400 italic">Not mapped</span>}
                </TableCell>
                <TableCell className="text-center text-slate-600">{exam.studentCount}</TableCell>
                <TableCell className="text-center font-medium text-slate-700">{exam.averageScore}</TableCell>
                <TableCell>{getStatusBadge(exam.status)}</TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleSync(exam.id)}
                    disabled={exam.status === "Synced" || exam.status === "Mismatch" || isSyncing === exam.id}
                  >
                    {isSyncing === exam.id ? (
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <RefreshCw className="w-4 h-4 mr-2" />
                    )}
                    {exam.status === "Synced" ? "Synced" : "Sync Now"}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
