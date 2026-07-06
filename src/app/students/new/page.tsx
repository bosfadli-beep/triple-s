"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AppLayout from "@/components/layout/app-layout";
import { supabase } from "@/lib/supabase-client";
import { ChevronLeft, Save, User, MapPin, GraduationCap, Calendar, Loader as Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FormField, FormInput, FormSelect, FormTextarea } from "@/components/shared/form-fields";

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
    entry_date: new Date().toISOString().split('T')[0],
    email: "",
    password: "",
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

      if (ayError || !activeAy) throw new Error("No active Academic Year found. Please set an active academic year first.");

      // 2. Create auth user if email provided
      let profileId: string | null = null;
      if (formData.email && formData.password) {
        const { data: { session: adminSession } } = await supabase.auth.getSession();
        const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
          options: { data: { full_name: formData.full_name } },
        });
        if (signUpError) throw new Error(`Auth creation failed: ${signUpError.message}`);
        profileId = signUpData.user?.id ?? null;
        if (profileId) {
          await supabase.from("profiles").upsert([{ id: profileId, full_name: formData.full_name, login_identifier: formData.email, is_active: true }], { onConflict: "id" });
          const { data: roleData } = await supabase.from("roles").select("id").eq("role_name", "Student").single();
          if (roleData) await supabase.from("user_roles").insert([{ user_id: profileId, role_id: roleData.id }]);
        }
        if (adminSession) {
          await supabase.auth.setSession({ access_token: adminSession.access_token, refresh_token: adminSession.refresh_token });
        }
      }

      // 3. Insert student
      const { data: studentData, error: studentError } = await supabase
        .from("students")
        .insert([{
          nis: formData.nis,
          nisn: formData.nisn,
          full_name: formData.full_name,
          gender: formData.gender,
          birth_place: formData.birth_place,
          birth_date: formData.birth_date || null,
          religion: formData.religion,
          address: formData.address,
          entry_date: formData.entry_date || null,
          entry_academic_year_id: activeAy.id,
          status: formData.status,
          student_status_date: formData.entry_date || null,
          current_classroom_id: formData.current_classroom_id || null,
        }])
        .select("id")
        .single();

      if (studentError) throw new Error(studentError.message);

      // 4. Link student_accounts
      if (profileId) {
        await supabase.from("student_accounts").insert([{ student_id: studentData.id, profile_id: profileId }]);
      }

      // 5. Insert student_classroom mapping if classroom is selected
      if (formData.current_classroom_id) {
        const { error: mappingError } = await supabase
          .from("student_classrooms")
          .insert([{
            student_id: studentData.id,
            classroom_id: formData.current_classroom_id,
            academic_year_id: activeAy.id,
            is_active: true,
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
                  <FormField label="Full Name" required>
                    <FormInput required name="full_name" value={formData.full_name} onChange={handleChange} placeholder="Enter student's full name" />
                  </FormField>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField label="Gender" required>
                      <FormSelect required name="gender" value={formData.gender} onChange={handleChange}>
                        <option value="">Select Gender</option>
                        <option value="L">Laki-laki (L)</option>
                        <option value="P">Perempuan (P)</option>
                      </FormSelect>
                    </FormField>
                    <FormField label="Religion">
                      <FormInput name="religion" value={formData.religion} onChange={handleChange} placeholder="e.g. Islam, Kristen" />
                    </FormField>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField label="Birth Place">
                      <FormInput name="birth_place" value={formData.birth_place} onChange={handleChange} placeholder="City of birth" />
                    </FormField>
                    <FormField label="Birth Date">
                      <FormInput type="date" name="birth_date" value={formData.birth_date} onChange={handleChange} className="text-slate-700" />
                    </FormField>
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
                  <FormField label="Address">
                    <FormTextarea
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="Full residential address"
                    />
                  </FormField>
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
                  <FormField label="NIS (Local ID)" required>
                    <FormInput required name="nis" value={formData.nis} onChange={handleChange} placeholder="Nomor Induk Siswa" className="font-mono text-sm" />
                  </FormField>
                  <FormField label="NISN (National ID)">
                    <FormInput name="nisn" value={formData.nisn} onChange={handleChange} placeholder="Nomor Induk Siswa Nasional" className="font-mono text-sm" />
                  </FormField>
                  <div className="space-y-2 pt-2 border-t border-slate-100 mt-4">
                    <FormField label="Assign Classroom">
                      <FormSelect name="current_classroom_id" value={formData.current_classroom_id} onChange={handleChange}>
                        <option value="">Unassigned</option>
                        {classrooms.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </FormSelect>
                    </FormField>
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
                  <FormField label="Entry Date" required>
                    <FormInput required type="date" name="entry_date" value={formData.entry_date} onChange={handleChange} className="text-slate-700" />
                  </FormField>
                  <FormField label="Current Status" required>
                    <FormSelect required name="status" value={formData.status} onChange={handleChange}>
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                      <option value="Graduated">Graduated</option>
                      <option value="Transferred">Transferred</option>
                    </FormSelect>
                  </FormField>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm">
                <CardHeader className="border-b border-slate-100 pb-4">
                  <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <User className="w-5 h-5 text-sd-primary" />
                    Login Credentials <span className="text-xs font-normal text-slate-400">(Optional)</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <p className="text-xs text-slate-400 bg-slate-50 p-3 rounded-lg border">
                    If provided, the student will be able to log in and take online exams.
                  </p>
                  <FormField label="Email">
                    <FormInput type="email" name="email" value={formData.email} onChange={handleChange} placeholder="student@school.edu" />
                  </FormField>
                  <FormField label="Password">
                    <FormInput type="password" name="password" value={formData.password} onChange={handleChange} placeholder="Min. 6 characters" />
                  </FormField>
                </CardContent>
              </Card>
            </div>

          </div>
        </form>
      </div>
    </AppLayout>
  );
}