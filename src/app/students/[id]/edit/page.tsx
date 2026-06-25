"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import AppLayout from "@/components/layout/app-layout";
import { supabase } from "@/lib/supabase-client";
import { ChevronLeft, Save, User, MapPin, GraduationCap, Calendar, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function EditStudentPage() {
  const router = useRouter();
  const { id } = useParams() as { id: string };
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [classrooms, setClassrooms] = useState<{ id: string; name: string }[]>([]);
  const [errorMsg, setErrorMsg] = useState("");
  const [originalClassroomId, setOriginalClassroomId] = useState("");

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
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const { data: cData } = await supabase.from("classrooms").select("id, name").order("name");
        if (cData) setClassrooms(cData);

        const { data: sData, error: sError } = await supabase
          .from("students")
          .select("*")
          .eq("id", id)
          .single();

        if (sError) throw new Error(sError.message);
        if (sData) {
          setFormData({
            nis: sData.nis || "",
            nisn: sData.nisn || "",
            full_name: sData.full_name || "",
            gender: sData.gender || "",
            birth_place: sData.birth_place || "",
            birth_date: sData.birth_date || "",
            religion: sData.religion || "",
            address: sData.address || "",
            status: sData.status || "Active",
            current_classroom_id: sData.current_classroom_id || "",
          });
          setOriginalClassroomId(sData.current_classroom_id || "");
        }
      } catch (err: unknown) {
        setErrorMsg((err as Error).message);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");

    try {
      // 1. Update student
      const { error: studentError } = await supabase
        .from("students")
        .update({
          nis: formData.nis,
          nisn: formData.nisn,
          full_name: formData.full_name,
          gender: formData.gender,
          birth_place: formData.birth_place,
          birth_date: formData.birth_date || null,
          religion: formData.religion,
          address: formData.address,
          status: formData.status,
          current_classroom_id: formData.current_classroom_id || null,
        })
        .eq("id", id);

      if (studentError) throw new Error(studentError.message);

      // 2. Handle classroom change
      if (formData.current_classroom_id !== originalClassroomId) {
        // If they removed the classroom, we might close the old mapping, but per req,
        // we just need to "update classroom assignment when changed".

        // End current mapping
        if (originalClassroomId) {
          const today = new Date().toISOString().split('T')[0];
          await supabase
            .from("student_classrooms")
            .update({ end_date: today })
            .eq("student_id", id)
            .eq("classroom_id", originalClassroomId)
            .is("end_date", null);
        }

        // Create new mapping if one is selected
        if (formData.current_classroom_id) {
          const { data: activeAy } = await supabase.from("academic_years").select("id").eq("is_active", true).single();
          const { data: activeSem } = await supabase.from("semesters").select("id").eq("is_active", true).single();

          if (activeAy && activeSem) {
            await supabase
              .from("student_classrooms")
              .insert([{
                student_id: id,
                classroom_id: formData.current_classroom_id,
                academic_year_id: activeAy.id,
                semester_id: activeSem.id,
                start_date: new Date().toISOString().split('T')[0]
              }]);
          }
        }
      }

      router.push("/students");
    } catch (err: unknown) {
      setErrorMsg((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <AppLayout>
      <div className="flex items-center justify-center h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-sd-primary" />
      </div>
    </AppLayout>
  );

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
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Edit Student</h1>
              <p className="text-sm text-slate-500 mt-1">Update student information and assignments.</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => router.back()} className="bg-white">
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={saving} className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm min-w-[120px]">
              {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </div>

        {errorMsg && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg border border-red-100 text-sm font-medium">
            {errorMsg}
          </div>
        )}

        <form id="edit-student-form" onSubmit={handleSubmit} className="space-y-6">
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