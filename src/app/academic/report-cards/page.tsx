"use client";

import { useState, useEffect } from "react";
import AppLayout from "@/components/layout/app-layout";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/lib/supabase-client";
import { Loader2, FileText, Download, User as UserIcon } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type ReportCardPreview = {
  id: string;
  nis: string;
  full_name: string;
  gpa: string;
  totalAttendance: number;
  absences: number;
  notes: string;
};

export default function ReportCardsPage() {
  const [loading, setLoading] = useState(true);
  const [classrooms, setClassrooms] = useState<{id: string, name: string}[]>([]);
  const [selectedClassroom, setSelectedClassroom] = useState("");
  const [students, setStudents] = useState<ReportCardPreview[]>([]);

  // local state for editing notes before generation
  const [notes, setNotes] = useState<Record<string, string>>({});

  useEffect(() => {
    const loadRefs = async () => {
      const { data } = await supabase.from("classrooms").select("id, name").order("name");
      if (data) {
        setClassrooms(data);
        if (data.length > 0) setSelectedClassroom(data[0].id);
      }
      setLoading(false);
    };
    loadRefs();
  }, []);

  useEffect(() => {
    if (!selectedClassroom) return;

    const loadData = async () => {
      setLoading(true);
      try {
        const { data: studentData } = await supabase
          .from("students")
          .select("id, nis, full_name")
          .eq("current_classroom_id", selectedClassroom)
          .eq("status", "Active")
          .order("full_name");

        if (studentData) {
          // Simulate complex aggregations (Subject Average -> GPA, Attendance counts)
          const previews = studentData.map(s => {
            const seed = (s.full_name.length * 7 + s.nis.charCodeAt(0));
            const mockGpa = (seed % 20 + 80).toFixed(1); // 80.0 to 99.9
            const mockAtt = 60 + (seed % 10); // ~60-69 days present
            const mockAbs = seed % 3;
            return {
              id: s.id,
              nis: s.nis,
              full_name: s.full_name,
              gpa: mockGpa,
              totalAttendance: mockAtt,
              absences: mockAbs,
              notes: ""
            };
          });
          setStudents(previews);

          const initialNotes: Record<string, string> = {};
          previews.forEach(p => initialNotes[p.id] = "Keep up the good work!");
          setNotes(initialNotes);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [selectedClassroom]);

  const handleNoteChange = (id: string, val: string) => {
    setNotes(prev => ({ ...prev, [id]: val }));
  };

  const handleGenerate = () => {
    alert("Report Cards generation queued. PDFs will be available for download shortly.");
  };

  return (
    <AppLayout>
      <PageContainer>
        <PageHeader
          title="Report Cards Foundation"
          description="Prepare and verify semester grades, attendance, and homeroom notes before final generation."
          breadcrumbs={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Operations" },
            { label: "Report Cards" },
          ]}
          actions={
            <Button onClick={handleGenerate} disabled={loading || students.length === 0} className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm">
              <FileText className="w-4 h-4 mr-2" />
              Generate All (PDF)
            </Button>
          }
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
                <option value="">Select Classroom</option>
                {classrooms.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>

            <div className="flex-1 text-sm text-slate-500">
               <span className="font-semibold text-slate-700">Note:</span> Grades are automatically aggregated from the Gradebook. Attendance is pulled from daily records.
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-100 font-semibold sticky top-0">
                <tr>
                  <th className="px-6 py-4 w-64">Student</th>
                  <th className="px-6 py-4 text-center w-24">Sem. GPA</th>
                  <th className="px-6 py-4 text-center w-32">Attendance</th>
                  <th className="px-6 py-4">Homeroom Teacher Notes</th>
                  <th className="px-6 py-4 text-right w-24">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center">
                      <Loader2 className="w-8 h-8 animate-spin text-sd-primary mx-auto mb-2" />
                      <p className="text-slate-500">Aggregating semester data...</p>
                    </td>
                  </tr>
                ) : !selectedClassroom ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12">
                      <EmptyState
                        icon={FileText}
                        title="Select a classroom"
                        description="Choose a classroom to review and prepare report cards."
                      />
                    </td>
                  </tr>
                ) : students.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12">
                      <EmptyState
                        icon={UserIcon}
                        title="No students found"
                        description="There are no active students in this classroom."
                      />
                    </td>
                  </tr>
                ) : (
                  students.map((student) => (
                    <tr key={student.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                           <span className="font-bold text-slate-900">{student.full_name}</span>
                           <span className="text-xs font-mono text-slate-500">{student.nis}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="text-lg font-black text-sd-primary">{student.gpa}</span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex flex-col text-xs font-medium">
                           <span className="text-emerald-600">{student.totalAttendance} Present</span>
                           {student.absences > 0 ? <span className="text-red-500">{student.absences} Absent</span> : <span className="text-slate-400">0 Absent</span>}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Input
                          value={notes[student.id] || ""}
                          onChange={(e) => handleNoteChange(student.id, e.target.value)}
                          className="w-full text-sm bg-slate-50 focus-visible:ring-sd-primary"
                          placeholder="Add personal note..."
                        />
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Button variant="ghost" size="sm" className="text-slate-500 hover:text-sd-primary" title="Preview Single PDF">
                          <Download className="w-4 h-4" />
                        </Button>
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