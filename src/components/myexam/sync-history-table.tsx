"use client";

import { useState } from "react";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { FilterToolbar } from "@/components/shared/filter-toolbar";
import { Badge } from "@/components/ui/badge";
import { RotateCcw, CheckCircle } from "lucide-react";
import { toastService } from "@/lib/errors/toast-service";
import { AuditService } from "@/lib/audit/audit-service";
import { format } from "date-fns";

// Mock data based on exam_assessment_syncs
const MOCK_HISTORY = [
  {
    id: "sync-1",
    examTitle: "Final Science Grade 5",
    assessmentTitle: "Science Final Exam (5B)",
    syncedAt: "2023-11-15T10:30:00Z",
    syncedBy: "Teacher Sarah",
    studentCount: 28,
    status: "Success",
  },
  {
    id: "sync-2",
    examTitle: "Midterm History Grade 6",
    assessmentTitle: "History Midterm (6A)",
    syncedAt: "2023-11-10T14:15:00Z",
    syncedBy: "Teacher John",
    studentCount: 32,
    status: "Success",
  }
];

export default function SyncHistoryTable() {
  const [data, setData] = useState(MOCK_HISTORY);
  const [isRollingBack, setIsRollingBack] = useState<string | null>(null);


  const handleRollback = async (syncId: string) => {
    setIsRollingBack(syncId);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Remove from history
    setData(prev => prev.filter(item => item.id !== syncId));

    // Audit Log
    AuditService.logMyExam('user-id', 'DELETE', `Rolled back sync ${syncId}`, syncId);

    toastService.success(
      "The sync has been reversed and scores removed from the gradebook.", "Rollback Successful");


    setIsRollingBack(null);
  };

  return (
    <div className="bg-white rounded-lg border shadow-sm">
      <FilterToolbar
        searchPlaceholder="Search history..." searchValue="" onSearchChange={() => {}}
      />
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date / Time</TableHead>
              <TableHead>Exam Title</TableHead>
              <TableHead>Assessment Mapped</TableHead>
              <TableHead>Synced By</TableHead>
              <TableHead className="text-center">Records</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-slate-500">
                  No sync history found.
                </TableCell>
              </TableRow>
            ) : (
              data.map((record) => (
                <TableRow key={record.id}>
                  <TableCell className="text-slate-600">
                    {format(new Date(record.syncedAt), "MMM dd, yyyy HH:mm")}
                  </TableCell>
                  <TableCell className="font-medium text-slate-900">{record.examTitle}</TableCell>
                  <TableCell className="text-slate-600">{record.assessmentTitle}</TableCell>
                  <TableCell className="text-slate-600">{record.syncedBy}</TableCell>
                  <TableCell className="text-center text-slate-600">{record.studentCount}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-emerald-600 bg-emerald-50 border-emerald-200">
                      <CheckCircle className="w-3 h-3 mr-1" /> {record.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      onClick={() => handleRollback(record.id)}
                      disabled={isRollingBack === record.id}
                    >
                      {isRollingBack === record.id ? (
                        <RotateCcw className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <RotateCcw className="w-4 h-4 mr-2" />
                      )}
                      Rollback
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
