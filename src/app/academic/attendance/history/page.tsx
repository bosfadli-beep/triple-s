"use client";

import { useEffect, useState } from "react";
import AppLayout from "@/components/layout/app-layout";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/lib/supabase-client";
import { Loader2, Calendar as CalendarIcon } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { format, subDays } from "date-fns";

type AttendanceRecord = {
  id: string;
  student: { full_name: string; nis: string };
  classroom: { name: string };
  date: string;
  status: string;
};

export default function AttendanceHistoryPage() {
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [classrooms, setClassrooms] = useState<{id: string, name: string}[]>([]);

  const [selectedClassroom, setSelectedClassroom] = useState("");
  const [dateFrom, setDateFrom] = useState(format(subDays(new Date(), 7), 'yyyy-MM-dd'));
  const [dateTo, setDateTo] = useState(format(new Date(), 'yyyy-MM-dd'));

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

    const loadHistory = async () => {
      setLoading(true);
      try {
        const { data } = await supabase
          .from("attendance")
          .select(`
            id,
            date,
            status,
            student:student_id ( full_name, nis ),
            classroom:classroom_id ( name )
          `)
          .eq("classroom_id", selectedClassroom)
          .gte("date", dateFrom)
          .lte("date", dateTo)
          .order("date", { ascending: false });

        if (data) {
          setRecords(data as unknown as AttendanceRecord[]);
        } else {
          setRecords([]);
        }
      } catch {
        setRecords([]);
      } finally {
        setLoading(false);
      }
    };

    loadHistory();
  }, [selectedClassroom, dateFrom, dateTo]);

  const getStatusColor = (status: string) => {
    if (status === "Present") return "bg-emerald-100 text-emerald-700";
    if (status === "Sick" || status === "Permission") return "bg-amber-100 text-amber-700";
    if (status === "Absent") return "bg-red-100 text-red-700";
    if (status === "Late") return "bg-purple-100 text-purple-700";
    return "bg-slate-100 text-slate-700";
  };

  return (
    <AppLayout>
      <PageContainer>
        <PageHeader
          title="Attendance History"
          description="View past attendance records for a specific classroom and date range."
          breadcrumbs={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Operations" },
            { label: "Attendance", href: "/academic/attendance" },
            { label: "History" },
          ]}
        />

        <Card className="border-0 shadow-sm mb-6">
          <CardContent className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4 items-center bg-slate-50 rounded-xl">
            <div>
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

            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 block">From Date</label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-full bg-white h-10 px-3 text-sm border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sd-primary"
                disabled={loading}
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 block">To Date</label>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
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
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Student</th>
                  <th className="px-6 py-4">NIS</th>
                  <th className="px-6 py-4">Classroom</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center">
                      <Loader2 className="w-8 h-8 animate-spin text-sd-primary mx-auto mb-2" />
                      <p className="text-slate-500">Loading records...</p>
                    </td>
                  </tr>
                ) : records.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12">
                      <EmptyState
                        icon={CalendarIcon}
                        title="No attendance records found"
                        description="There is no attendance data for the selected classroom and date range."
                      />
                    </td>
                  </tr>
                ) : (
                  records.map((record) => (
                    <tr key={record.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-4 font-medium text-slate-900">{format(new Date(record.date), 'MMM dd, yyyy')}</td>
                      <td className="px-6 py-4 font-medium text-slate-900">{record.student?.full_name}</td>
                      <td className="px-6 py-4 font-mono text-slate-500">{record.student?.nis}</td>
                      <td className="px-6 py-4 text-slate-600">{record.classroom?.name}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold tracking-wider ${getStatusColor(record.status)}`}>
                          {record.status}
                        </span>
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
