"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AppLayout from "@/components/layout/app-layout";
import { supabase } from "@/lib/supabase-client";
import { ChevronLeft, Save, Clock, Users, Loader as Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FormField, FormInput, FormSelect } from "@/components/shared/form-fields";

export default function NewExamSessionPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [examPackages, setExamPackages] = useState<{id: string; title: string}[]>([]);
  const [classrooms, setClassrooms] = useState<{id: string; name: string}[]>([]);
  const [students, setStudents] = useState<{id: string; full_name: string; nis: string}[]>([]);
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [selectedClassroom, setSelectedClassroom] = useState("");
  const [formData, setFormData] = useState({
    exam_package_id: "", session_name: "", session_type: "Regular",
    start_at: "", end_at: "",
  });

  useEffect(() => {
    Promise.all([
      supabase.from("exam_packages").select("id, title").eq("status", "Published").order("title"),
      supabase.from("classrooms").select("id, name").eq("is_active", true).order("name"),
    ]).then(([epRes, cRes]) => {
      if (epRes.data) setExamPackages(epRes.data);
      if (cRes.data) setClassrooms(cRes.data);
    });
  }, []);

  // Auto-load students when classroom is selected
  useEffect(() => {
    if (!selectedClassroom) {
      setTimeout(() => { setStudents([]); setSelectedStudents([]); }, 0);
      return;
    }
    supabase.from("student_classrooms")
      .select("students ( id, full_name, nis )")
      .eq("classroom_id", selectedClassroom)
      .eq("is_active", true)
      .then(({ data }) => {
        if (data) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const studs = (data as any[]).map((sc: any) => sc.students).filter(Boolean) as {id: string; full_name: string; nis: string}[];
          setStudents(studs);
          setSelectedStudents(studs.map(s => s.id));
        }
      });
  }, [selectedClassroom]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const toggleStudent = (id: string) => {
    setSelectedStudents(prev => prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    try {
      const { data: session, error: sesErr } = await supabase.from("exam_sessions").insert([{
        exam_package_id: formData.exam_package_id,
        session_name: formData.session_name,
        session_type: formData.session_type,
        start_at: formData.start_at || null,
        end_at: formData.end_at || null,
        is_active: false,
      }]).select("id").single();

      if (sesErr) throw new Error(sesErr.message);

      // Assign selected students
      if (selectedStudents.length > 0 && session) {
        const rows = selectedStudents.map(student_id => ({ exam_session_id: session.id, student_id }));
        const { error: assErr } = await supabase.from("exam_session_students").insert(rows);
        if (assErr) throw new Error(`Session created but student assignment failed: ${assErr.message}`);
      }

      router.push("/myexam/exam-sessions");
    } catch (err: unknown) { setErrorMsg((err as Error).message); }
    finally { setLoading(false); }
  };

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => router.back()} className="h-9 w-9 bg-white"><ChevronLeft className="h-4 w-4" /></Button>
          <div><h1 className="text-2xl font-bold text-slate-900">Schedule Exam Session</h1><p className="text-sm text-slate-500">Set date, time, and assign students.</p></div>
        </div>
        {errorMsg && <div className="bg-red-50 text-red-600 p-4 rounded-lg border border-red-100 text-sm">{errorMsg}</div>}
        <form onSubmit={handleSubmit} className="space-y-6">
          <Card className="border-0 shadow-sm">
            <CardHeader className="border-b border-slate-100 pb-4">
              <CardTitle className="text-lg font-semibold flex items-center gap-2"><Clock className="w-5 h-5 text-sd-primary" />Session Details</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <FormField label="Session Name" required>
                <FormInput required name="session_name" value={formData.session_name} onChange={handleChange} placeholder="e.g. Midterm - Class 5A" />
              </FormField>
              <FormField label="Exam Package" required>
                <FormSelect name="exam_package_id" value={formData.exam_package_id} onChange={handleChange} required>
                  <option value="">Select exam package...</option>
                  {examPackages.map(ep => <option key={ep.id} value={ep.id}>{ep.title}</option>)}
                </FormSelect>
              </FormField>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField label="Session Type">
                  <FormSelect name="session_type" value={formData.session_type} onChange={handleChange}>
                    <option value="Regular">Regular</option>
                    <option value="Remedial">Remedial</option>
                    <option value="Susulan">Susulan</option>
                  </FormSelect>
                </FormField>
                <FormField label="Start Date/Time">
                  <FormInput type="datetime-local" name="start_at" value={formData.start_at} onChange={handleChange} />
                </FormField>
                <FormField label="End Date/Time">
                  <FormInput type="datetime-local" name="end_at" value={formData.end_at} onChange={handleChange} />
                </FormField>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardHeader className="border-b border-slate-100 pb-4">
              <CardTitle className="text-lg font-semibold flex items-center gap-2"><Users className="w-5 h-5 text-sd-primary" />Assign Students</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <FormField label="Load Students from Classroom">
                <FormSelect name="classroom_filter" value={selectedClassroom} onChange={(e) => setSelectedClassroom(e.target.value)}>
                  <option value="">Select classroom to load students...</option>
                  {classrooms.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </FormSelect>
              </FormField>
              {students.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-slate-700">{selectedStudents.length} of {students.length} students selected</span>
                    <div className="flex gap-2">
                      <Button type="button" variant="outline" size="sm" onClick={() => setSelectedStudents(students.map(s => s.id))} className="text-xs h-7">All</Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => setSelectedStudents([])} className="text-xs h-7">None</Button>
                    </div>
                  </div>
                  <div className="border rounded-lg max-h-48 overflow-y-auto divide-y">
                    {students.map(student => (
                      <label key={student.id} className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 cursor-pointer text-sm">
                        <input type="checkbox" checked={selectedStudents.includes(student.id)} onChange={() => toggleStudent(student.id)} className="rounded" />
                        <span className="font-medium text-slate-800">{student.full_name}</span>
                        <span className="text-slate-400 ml-auto font-mono text-xs">{student.nis}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
              {!selectedClassroom && <p className="text-sm text-slate-400">Select a classroom above to automatically load the enrolled students.</p>}
            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => router.back()} className="bg-white">Cancel</Button>
            <Button type="submit" disabled={loading} className="bg-sd-primary hover:bg-sd-primary/90 text-white min-w-[140px]">
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}{loading ? "Scheduling..." : "Schedule Session"}
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
