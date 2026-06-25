"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AppLayout from "@/components/layout/app-layout";
import { supabase } from "@/lib/supabase-client";
import { ChevronLeft, Save, User, MapPin, GraduationCap, Calendar, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function NewStudentPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [classrooms, setClassrooms] = useState<{ id: string; name: string }[]>([]);
  const [errorMsg, setErrorMsg] = useState("");

  const [formData, setFormData] = useState({
    nis: "",
    nisn: "",
    full_name: "",
    gender: "",
    birth_place: "",
    birth_date: "",
    religion: "",
    address: "",
    status: "Active",
    current_classroom_id: "",
    entry_date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    const loadClassrooms = async () => {
      const { data } = await supabase
        .from("classrooms")
        .select("id, name")
        .order("name");
      if (data) setClassrooms(data);
    };
    loadClassrooms();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      // 1. Get active Academic Year
      const { data: activeAy, error: ayError } = await supabase
        .from("academic_years")
        .select("id")
        .eq("is_active", true)
        .single();

      if (ayError || !activeAy) throw new Error("No active Academic Year found.");

      // 2. Get active Semester
      const { data: activeSem, error: semError } = await supabase
        .from("semesters")
        .select("id")
        .eq("is_active", true)
        .single();

      if (semError || !activeSem) throw new Error("No active Semester found.");

      // 3. Insert student
      const { data: studentData, error: studentError } = await supabase
        .from("students")
        .insert([{
          ...formData, birth_date: formData.birth_date || null, current_classroom_id: formData.current_classroom_id || null,
          entry_academic_year_id: activeAy.id,
          student_status_date: formData.entry_date
        }])
        .select("id")
        .single();

      if (studentError) throw new Error(studentError.message);

      // 4. Insert student_classroom mapping if classroom is selected
      if (formData.current_classroom_id) {
        const { error: mappingError } = await supabase
          .from("student_classrooms")
          .insert([{
            student_id: studentData.id,
            classroom_id: formData.current_classroom_id,
            academic_year_id: activeAy.id,
            semester_id: activeSem.id,
            start_date: formData.entry_date
          }]);

        if (mappingError) throw new Error(mappingError.message);
      }

      router.push("/students");
    } catch (err: unknown) {
      setErrorMsg((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" onClick={() => router.back()} className="h-9 w-9 bg-white">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Add New Student</h1>
              <p className="text-sm text-slate-500 mt-1">Register a new student into the system.</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => router.back()} className="bg-white">
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={loading} className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm min-w-[120px]">
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              {loading ? "Saving..." : "Save Student"}
            </Button>
          </div>
        </div>

        {errorMsg && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg border border-red-100 text-sm font-medium">
            {errorMsg}
          </div>
        )}

        <form id="student-form" onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            {/* Left Column - Personal Info */}
            <div className="md:col-span-2 space-y-6">
              <Card className="border-0 shadow-sm">
                <CardHeader className="border-b border-slate-100 pb-4">
                  <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <User className="w-5 h-5 text-sd-primary" />
                    Personal Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Full Name <span className="text-red-500">*</span></label>
                    <Input required name="full_name" value={formData.full_name} onChange={handleChange} placeholder="Enter student's full name" className="bg-slate-50 focus-visible:ring-sd-primary" />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Gender <span className="text-red-500">*</span></label>
                      <select required name="gender" value={formData.gender} onChange={handleChange} className="w-full h-10 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sd-primary focus:border-transparent text-slate-700">
                        <option value="">Select Gender</option>
                        <option value="L">Laki-laki (L)</option>
                        <option value="P">Perempuan (P)</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Religion</label>
                      <Input name="religion" value={formData.religion} onChange={handleChange} placeholder="e.g. Islam, Kristen" className="bg-slate-50 focus-visible:ring-sd-primary" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Birth Place</label>
                      <Input name="birth_place" value={formData.birth_place} onChange={handleChange} placeholder="City of birth" className="bg-slate-50 focus-visible:ring-sd-primary" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Birth Date</label>
                      <Input type="date" name="birth_date" value={formData.birth_date} onChange={handleChange} className="bg-slate-50 focus-visible:ring-sd-primary text-slate-700" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm">
                <CardHeader className="border-b border-slate-100 pb-4">
                  <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-sd-primary" />
                    Contact Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Address</label>
                    <textarea
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="Full residential address"
                      className="w-full min-h-[100px] p-3 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sd-primary focus:border-transparent resize-y"
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column - Academic & Status */}
            <div className="space-y-6">
              <Card className="border-0 shadow-sm">
                <CardHeader className="border-b border-slate-100 pb-4">
                  <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-sd-primary" />
                    Academic Identity
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">NIS (Local ID) <span className="text-red-500">*</span></label>
                    <Input required name="nis" value={formData.nis} onChange={handleChange} placeholder="Nomor Induk Siswa" className="bg-slate-50 focus-visible:ring-sd-primary font-mono text-sm" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">NISN (National ID)</label>
                    <Input name="nisn" value={formData.nisn} onChange={handleChange} placeholder="Nomor Induk Siswa Nasional" className="bg-slate-50 focus-visible:ring-sd-primary font-mono text-sm" />
                  </div>
                  <div className="space-y-2 pt-2 border-t border-slate-100 mt-4">
                    <label className="text-sm font-medium text-slate-700">Assign Classroom</label>
                    <select name="current_classroom_id" value={formData.current_classroom_id} onChange={handleChange} className="w-full h-10 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sd-primary focus:border-transparent text-slate-700">
                      <option value="">Unassigned</option>
                      {classrooms.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm">
                <CardHeader className="border-b border-slate-100 pb-4">
                  <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-sd-primary" />
                    Enrollment Status
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Entry Date <span className="text-red-500">*</span></label>
                    <Input required type="date" name="entry_date" value={formData.entry_date} onChange={handleChange} className="bg-slate-50 focus-visible:ring-sd-primary text-slate-700" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Current Status <span className="text-red-500">*</span></label>
                    <select required name="status" value={formData.status} onChange={handleChange} className="w-full h-10 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sd-primary focus:border-transparent text-slate-700">
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                      <option value="Graduated">Graduated</option>
                      <option value="Transferred">Transferred</option>
                    </select>
                  </div>
                </CardContent>
              </Card>
            </div>

          </div>
        </form>
      </div>
    </AppLayout>
  );
}