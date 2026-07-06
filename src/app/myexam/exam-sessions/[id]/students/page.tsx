"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import AppLayout from "@/components/layout/app-layout";
import { supabase } from "@/lib/supabase-client";
import { ChevronLeft, Plus, Trash2, Users, Loader2, UserCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FormSelect } from "@/components/shared/form-fields";

type AssignedStudent = {
  id: string; // exam_session_students row id
  student_id: string;
  full_name: string;
  nis: string;
};

type AvailableStudent = {
  id: string;
  full_name: string;
  nis: string;
};

export default function ExamSessionStudentsPage() {
  const { id: sessionId } = useParams() as { id: string };
  const router = useRouter();

  const [sessionName, setSessionName] = useState("");
  const [assigned, setAssigned] = useState<AssignedStudent[]>([]);
  const [available, setAvailable] = useState<AvailableStudent[]>([]);
  const [classrooms, setClassrooms] = useState<{ id: string; name: string }[]>([]);
  const [selectedClassroom, setSelectedClassroom] = useState("");
  const [classroomStudents, setClassroomStudents] = useState<AvailableStudent[]>([]);
  const [selectedToAdd, setSelectedToAdd] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Load session + assigned students
  useEffect(() => {
    let isMounted = true;
    const fetch = async () => {
      setLoading(true);
      const [sesRes, assignRes, allStudentsRes, classroomsRes] = await Promise.all([
        supabase.from("exam_sessions").select("session_name").eq("id", sessionId).single(),
        supabase
          .from("exam_session_students")
          .select("id, student_id, students (id, full_name, nis)")
          .eq("exam_session_id", sessionId),
        supabase.from("students").select("id, full_name, nis").eq("status", "Active").order("full_name"),
        supabase.from("classrooms").select("id, name").eq("is_active", true).order("name"),
      ]);

      if (!isMounted) return;
      if (sesRes.data) setSessionName(sesRes.data.session_name);
      if (classroomsRes.data) setClassrooms(classroomsRes.data);

      if (assignRes.data) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const mapped: AssignedStudent[] = (assignRes.data as any[]).map((row) => ({
          id: row.id,
          student_id: row.student_id,
          full_name: row.students?.full_name ?? "Unknown",
          nis: row.students?.nis ?? "—",
        }));
        setAssigned(mapped);

        // Available = all students NOT already assigned
        const assignedIds = new Set(mapped.map((a) => a.student_id));
        if (allStudentsRes.data) {
          setAvailable(
            allStudentsRes.data.filter(
              (s: { id: string }) => !assignedIds.has(s.id)
            ) as AvailableStudent[]
          );
        }
      }
      setLoading(false);
    };
    fetch();
    return () => { isMounted = false; };
  }, [sessionId]);

  // Load students from selected classroom
  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      if (!selectedClassroom) {
        if (isMounted) {
          setClassroomStudents([]);
          setSelectedToAdd([]);
        }
        return;
      }
      const { data } = await supabase
        .from("student_classrooms")
        .select("students (id, full_name, nis)")
        .eq("classroom_id", selectedClassroom)
        .eq("is_active", true);

      if (!isMounted) return;
      if (data) {
        const assignedIds = new Set(assigned.map((a) => a.student_id));
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const studs = (data as any[])
          .map((sc) => sc.students)
          .filter(Boolean)
          .filter((s: { id: string }) => !assignedIds.has(s.id)) as AvailableStudent[];
        setClassroomStudents(studs);
        setSelectedToAdd(studs.map((s) => s.id));
      }
    };
    load();
    return () => { isMounted = false; };
  }, [selectedClassroom, assigned]);

  const handleRemove = async (rowId: string) => {
    const { error } = await supabase
      .from("exam_session_students")
      .delete()
      .eq("id", rowId);
    if (error) { setErrorMsg(error.message); return; }
    setAssigned((prev) => prev.filter((a) => a.id !== rowId));
  };

  const handleAddSelected = async () => {
    if (selectedToAdd.length === 0) return;
    setAdding(true);
    setErrorMsg("");
    try {
      const rows = selectedToAdd.map((student_id) => ({
        exam_session_id: sessionId,
        student_id,
      }));
      const { data, error } = await supabase
        .from("exam_session_students")
        .insert(rows)
        .select("id, student_id, students (id, full_name, nis)");
      if (error) throw new Error(error.message);
      if (data) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const newAssigned: AssignedStudent[] = (data as any[]).map((row) => ({
          id: row.id,
          student_id: row.student_id,
          full_name: row.students?.full_name ?? "Unknown",
          nis: row.students?.nis ?? "—",
        }));
        setAssigned((prev) => [...prev, ...newAssigned]);
        setClassroomStudents([]);
        setSelectedToAdd([]);
        setSelectedClassroom("");
      }
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setAdding(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="icon"
            onClick={() => router.back()}
            className="h-9 w-9 bg-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Manage Students</h1>
            <p className="text-sm text-slate-500">{sessionName}</p>
          </div>
        </div>

        {errorMsg && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg border border-red-100 text-sm">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Currently assigned */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="border-b border-slate-100 pb-4">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-sd-primary" />
                Assigned ({assigned.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {loading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="w-5 h-5 animate-spin text-sd-primary" />
                </div>
              ) : assigned.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-8">No students assigned yet.</p>
              ) : (
                <div className="max-h-80 overflow-y-auto divide-y divide-slate-50">
                  {assigned.map((a) => (
                    <div
                      key={a.id}
                      className="flex items-center justify-between px-4 py-2.5 hover:bg-slate-50"
                    >
                      <div>
                        <p className="text-sm font-medium text-slate-800">{a.full_name}</p>
                        <p className="text-xs text-slate-400 font-mono">{a.nis}</p>
                      </div>
                      <button
                        onClick={() => handleRemove(a.id)}
                        className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
                        title="Remove"
                        data-testid={`remove-student-${a.student_id}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Add students */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="border-b border-slate-100 pb-4">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Users className="w-4 h-4 text-sd-primary" />
                Add from Classroom
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              <div>
                <label className="text-xs font-medium text-slate-600 block mb-1">
                  Select Classroom
                </label>
                <FormSelect
                  name="classroom"
                  value={selectedClassroom}
                  onChange={(e) => setSelectedClassroom(e.target.value)}
                >
                  <option value="">Choose a classroom...</option>
                  {classrooms.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </FormSelect>
              </div>

              {classroomStudents.length > 0 && (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500">
                      {selectedToAdd.length}/{classroomStudents.length} selected
                    </span>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="text-xs h-7"
                        onClick={() => setSelectedToAdd(classroomStudents.map((s) => s.id))}
                      >All</Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="text-xs h-7"
                        onClick={() => setSelectedToAdd([])}
                      >None</Button>
                    </div>
                  </div>
                  <div className="border rounded-lg max-h-48 overflow-y-auto divide-y">
                    {classroomStudents.map((s) => (
                      <label
                        key={s.id}
                        className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 cursor-pointer text-sm"
                      >
                        <input
                          type="checkbox"
                          checked={selectedToAdd.includes(s.id)}
                          onChange={() =>
                            setSelectedToAdd((prev) =>
                              prev.includes(s.id)
                                ? prev.filter((id) => id !== s.id)
                                : [...prev, s.id]
                            )
                          }
                          className="rounded"
                        />
                        <span className="font-medium text-slate-800">{s.full_name}</span>
                        <span className="text-slate-400 ml-auto font-mono text-xs">{s.nis}</span>
                      </label>
                    ))}
                  </div>
                  <Button
                    onClick={handleAddSelected}
                    disabled={adding || selectedToAdd.length === 0}
                    className="w-full bg-sd-primary hover:bg-sd-primary/90 text-white"
                    data-testid="add-students-btn"
                  >
                    {adding ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Plus className="w-4 h-4 mr-2" />
                    )}
                    Add {selectedToAdd.length} Student{selectedToAdd.length !== 1 ? "s" : ""}
                  </Button>
                </>
              )}
              {selectedClassroom && classroomStudents.length === 0 && (
                <p className="text-sm text-slate-400 text-center py-4">
                  All students from this classroom are already assigned.
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Available students (all) — optional direct search */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="border-b border-slate-100 pb-4">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Users className="w-4 h-4 text-slate-400" />
              All Available Students ({available.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {available.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-6">
                All active students are already assigned.
              </p>
            ) : (
              <div className="max-h-48 overflow-y-auto divide-y divide-slate-50">
                {available.slice(0, 30).map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between px-4 py-2.5 hover:bg-slate-50"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-800">{s.full_name}</p>
                      <p className="text-xs text-slate-400 font-mono">{s.nis}</p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs"
                      onClick={async () => {
                        const { data, error } = await supabase
                          .from("exam_session_students")
                          .insert([{ exam_session_id: sessionId, student_id: s.id }])
                          .select("id, student_id, students (id, full_name, nis)")
                          .single();
                        if (error) { setErrorMsg(error.message); return; }
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        const d = data as any;
                        setAssigned((prev) => [
                          ...prev,
                          { id: d.id, student_id: d.student_id, full_name: d.students?.full_name ?? s.full_name, nis: d.students?.nis ?? s.nis },
                        ]);
                        setAvailable((prev) => prev.filter((a) => a.id !== s.id));
                      }}
                      data-testid={`add-single-${s.id}`}
                    >
                      Add
                    </Button>
                  </div>
                ))}
                {available.length > 30 && (
                  <p className="text-xs text-center text-slate-400 py-3">
                    Showing 30 of {available.length}. Use classroom filter above for bulk assignment.
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
