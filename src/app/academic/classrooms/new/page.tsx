"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AppLayout from "@/components/layout/app-layout";
import { supabase } from "@/lib/supabase-client";
import { ChevronLeft, Save, GraduationCap, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function NewClassroomPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Reference data
  const [academicYears, setAcademicYears] = useState<{id: string, name: string}[]>([]);
  const [levels, setLevels] = useState<{id: string, name: string}[]>([]);
  const [teachers, setTeachers] = useState<{id: string, full_name: string}[]>([]);

  const [formData, setFormData] = useState({
    name: "",
    capacity: "30",
    status: "Active",
    academic_year_id: "",
    level_id: "",
    homeroom_teacher_id: "",
  });

  useEffect(() => {
    const loadRefs = async () => {
      const [ayRes, levelsRes, teachersRes] = await Promise.all([
        supabase.from("academic_years").select("id, name, is_active").order("name", { ascending: false }),
        supabase.from("levels").select("id, name").order("order_idx"),
        supabase.from("teachers").select("id, full_name").eq("status", "Active").order("full_name")
      ]);

      if (ayRes.data) {
        setAcademicYears(ayRes.data);
        const activeAy = ayRes.data.find(a => a.is_active);
        if (activeAy) setFormData(f => ({ ...f, academic_year_id: activeAy.id }));
      }
      if (levelsRes.data) setLevels(levelsRes.data);
      if (teachersRes.data) setTeachers(teachersRes.data);
    };
    loadRefs();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const { error } = await supabase
        .from("classrooms")
        .insert([{
          name: formData.name,
          capacity: parseInt(formData.capacity, 10),
          status: formData.status,
          academic_year_id: formData.academic_year_id || null,
          level_id: formData.level_id || null,
          homeroom_teacher_id: formData.homeroom_teacher_id || null
        }]);

      if (error) throw new Error(error.message);

      router.push("/academic/classrooms");
    } catch (err: unknown) {
      setErrorMsg((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" onClick={() => router.back()} className="h-9 w-9 bg-white">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Add New Classroom</h1>
              <p className="text-sm text-slate-500 mt-1">Create a new class group.</p>
            </div>
          </div>
        </div>

        {errorMsg && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg border border-red-100 text-sm font-medium">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card className="border-0 shadow-sm">
            <CardHeader className="border-b border-slate-100 pb-4">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-sd-primary" />
                Classroom Details
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Classroom Name <span className="text-red-500">*</span></label>
                  <Input required name="name" value={formData.name} onChange={handleChange} placeholder="e.g. 1A" className="bg-slate-50 focus-visible:ring-sd-primary" />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Capacity <span className="text-red-500">*</span></label>
                  <Input required type="number" name="capacity" value={formData.capacity} onChange={handleChange} className="bg-slate-50 focus-visible:ring-sd-primary" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Academic Year <span className="text-red-500">*</span></label>
                  <select required name="academic_year_id" value={formData.academic_year_id} onChange={handleChange} className="w-full h-10 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sd-primary text-slate-700">
                    <option value="">Select Year</option>
                    {academicYears.map(ay => (
                      <option key={ay.id} value={ay.id}>{ay.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Level <span className="text-red-500">*</span></label>
                  <select required name="level_id" value={formData.level_id} onChange={handleChange} className="w-full h-10 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sd-primary text-slate-700">
                    <option value="">Select Level</option>
                    {levels.map(l => (
                      <option key={l.id} value={l.id}>{l.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Homeroom Teacher</label>
                  <select name="homeroom_teacher_id" value={formData.homeroom_teacher_id} onChange={handleChange} className="w-full h-10 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sd-primary text-slate-700">
                    <option value="">Unassigned</option>
                    {teachers.map(t => (
                      <option key={t.id} value={t.id}>{t.full_name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Status <span className="text-red-500">*</span></label>
                  <select required name="status" value={formData.status} onChange={handleChange} className="w-full h-10 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sd-primary text-slate-700">
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => router.back()} className="bg-white">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm min-w-[140px]">
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              {loading ? "Saving..." : "Save Classroom"}
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}