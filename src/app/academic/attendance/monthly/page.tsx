"use client";

import { useEffect, useState } from "react";
import AppLayout from "@/components/layout/app-layout";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/lib/supabase-client";
import { Loader2, Calendar as CalendarIcon } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { format, startOfMonth, endOfMonth } from "date-fns";

type StudentRecap = {
  id: string;
  nis: string;
  full_name: string;
  present: number;
  sick: number;
  permission: number;
  absent: number;
  late: number;
  total: number;
};

export default function MonthlyAttendancePage() {
  const [loading, setLoading] = useState(true);
  const [recap, setRecap] = useState<StudentRecap[]>([]);
  const [classrooms, setClassrooms] = useState<{id: string, name: string}[]>([]);

  const [selectedClassroom, setSelectedClassroom] = useState("");
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), 'yyyy-MM'));

  useEffect(() => {
    const loadRefs = async () => {
      const { data } = await supabase.from("classrooms").select("id, name").order("name");
      if (data) {
        setClassrooms(data);
        if (data.length > 0) setSelectedClassroom(data[0].id);
      }
    };
    loadRefs();
  }, []);

  useEffect(() => {
    if (!selectedClassroom) return;

    const loadRecap = async () => {
      setLoading(true);
      try {
        const [year, month] = selectedMonth.split('-');
        const dateObj = new Date(parseInt(year), parseInt(month) - 1, 1);
        const fromDate = format(startOfMonth(dateObj), 'yyyy-MM-dd');
        const toDate = format(endOfMonth(dateObj), 'yyyy-MM-dd');

        // Get students
        const { data: students } = await supabase
          .from("students")
          .select("id, nis, full_name")
          .eq("current_classroom_id", selectedClassroom)
          .eq("status", "Active")
          .order("full_name");

        if (!students) {
          setRecap([]);
          return;
        }

        // Get attendance
        const { data: attendance } = await supabase
          .from("attendance")
          .select("student_id, status")
          .eq("classroom_id", selectedClassroom)
          .gte("date", fromDate)
          .lte("date", toDate);

        const studentRecaps: Record<string, StudentRecap> = {};

        students.forEach(s => {
          studentRecaps[s.id] = {
            id: s.id, nis: s.nis, full_name: s.full_name,
            present: 0, sick: 0, permission: 0, absent: 0, late: 0, total: 0
          };
        });

        if (attendance) {
          attendance.forEach(a => {
            const r = studentRecaps[a.student_id];
            if (r) {
              r.total++;
              if (a.status === "Present") r.present++;
              else if (a.status === "Sick") r.sick++;
              else if (a.status === "Permission") r.permission++;
              else if (a.status === "Absent") r.absent++;
              else if (a.status === "Late") r.late++;
            }
          });
        }

        setRecap(Object.values(studentRecaps));
      } catch {
        setRecap([]);
      } finally {
        setLoading(false);
      }
    };

    loadRecap();
  }, [selectedClassroom, selectedMonth]);

  return (
    <AppLayout>
      <PageContainer>
        <PageHeader
          title="Monthly Recap"
          description="View attendance summaries for the selected month."
          breadcrumbs={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Operations" },
            { label: "Attendance", href: "/academic/attendance" },
            { label: "Monthly Recap" },
          ]}
        />

        <Card className="border-0 shadow-sm mb-6">
          <CardContent className="p-4 flex flex-col md:flex-row gap-4 items-center bg-slate-50 rounded-xl">
            <div className="w-full md:w-64">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 block">Classroom</label>
              <select
                className="w-full h-10 px-3 text-sm bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sd-primary text-slate-700"
                value={selectedClassroom}
                onChange={(e) => setSelectedClassroom(e.target.value)}
                disabled={loading}
              >
                {classrooms.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>

            <div className="w-full md:w-48">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 block">Month</label>
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="w-full bg-white h-10 px-3 text-sm border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sd-primary"
                disabled={loading}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-100 font-semibold sticky top-0">
                <tr>
                  <th className="px-6 py-4">Student</th>
                  <th className="px-6 py-4 text-center">Present</th>
                  <th className="px-6 py-4 text-center">Late</th>
                  <th className="px-6 py-4 text-center">Sick</th>
                  <th className="px-6 py-4 text-center">Permission</th>
                  <th className="px-6 py-4 text-center">Absent</th>
                  <th className="px-6 py-4 text-center border-l border-slate-200">Total Recorded</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center">
                      <Loader2 className="w-8 h-8 animate-spin text-sd-primary mx-auto mb-2" />
                      <p className="text-slate-500">Calculating monthly recap...</p>
                    </td>
                  </tr>
                ) : recap.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12">
                      <EmptyState
                        icon={CalendarIcon}
                        title="No students found"
                        description="There are no active students in this classroom."
                      />
                    </td>
                  </tr>
                ) : (
                  recap.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                           <span className="font-medium text-slate-900">{r.full_name}</span>
                           <span className="text-xs font-mono text-slate-500">{r.nis}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center font-bold text-emerald-600">{r.present}</td>
                      <td className="px-6 py-4 text-center font-bold text-purple-600">{r.late}</td>
                      <td className="px-6 py-4 text-center font-bold text-amber-600">{r.sick}</td>
                      <td className="px-6 py-4 text-center font-bold text-amber-600">{r.permission}</td>
                      <td className="px-6 py-4 text-center font-bold text-red-600">{r.absent}</td>
                      <td className="px-6 py-4 text-center font-mono font-medium text-slate-500 border-l border-slate-100 bg-slate-50/30">
                        {r.total} days
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </PageContainer>
    </AppLayout>
  );
}
