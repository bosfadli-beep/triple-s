"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import AppLayout from "@/components/layout/app-layout";
import { supabase } from "@/lib/supabase-client";
import { ChevronLeft, KeyRound, Mail, Loader as Loader2, User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FormField, FormInput, FormSelect } from "@/components/shared/form-fields";

export default function NewTeacherPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [formData, setFormData] = useState({
    nik: "",
    full_name: "",
    gender: "",
    status: "Active",
    // Auth credentials
    email: "",
    password: "",
    confirm_password: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    if (formData.password !== formData.confirm_password) {
      setErrorMsg("Passwords do not match.");
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setErrorMsg("Password must be at least 6 characters.");
      setLoading(false);
      return;
    }

    try {
      // STEP 1: Get current session to restore after signUp
      const { data: { session: currentSession } } = await supabase.auth.getSession();

      // STEP 2: Sign up creates auth user (Supabase may auto-create profile via trigger)
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: { full_name: formData.full_name },
        }
      });

      if (signUpError) throw new Error(`Auth creation failed: ${signUpError.message}`);
      const newUserId = signUpData.user?.id;
      if (!newUserId) throw new Error("Failed to get new user ID after sign up.");

      // STEP 3: Upsert profile (in case trigger didn't create it)
      const { error: profileError } = await supabase.from("profiles").upsert([{
        id: newUserId,
        full_name: formData.full_name,
        login_identifier: formData.email,
        is_active: formData.status === "Active",
      }], { onConflict: "id" });

      if (profileError) throw new Error(`Profile creation failed: ${profileError.message}`);

      // STEP 4: Get Teacher role ID
      const { data: roleData, error: roleError } = await supabase
        .from("roles")
        .select("id")
        .eq("role_name", "Teacher")
        .single();

      if (roleError || !roleData) throw new Error("Teacher role not found in roles table.");

      // STEP 5: Assign Teacher role
      const { error: userRoleError } = await supabase.from("user_roles").insert([{
        user_id: newUserId,
        role_id: roleData.id,
      }]);

      if (userRoleError && !userRoleError.message.includes("duplicate")) {
        throw new Error(`Role assignment failed: ${userRoleError.message}`);
      }

      // STEP 6: Create teacher record linked to profile
      const { error: teacherError } = await supabase.from("teachers").insert([{
        profile_id: newUserId,
        nik: formData.nik,
        full_name: formData.full_name,
        gender: formData.gender,
        is_active: formData.status === "Active",
      }]);

      if (teacherError) throw new Error(`Teacher record creation failed: ${teacherError.message}`);

      // STEP 7: Restore admin session
      if (currentSession) {
        await supabase.auth.setSession({
          access_token: currentSession.access_token,
          refresh_token: currentSession.refresh_token,
        });
      }

      setSuccessMsg(`Teacher "${formData.full_name}" created successfully. Login: ${formData.email}`);
      setTimeout(() => router.push("/academic/teachers"), 2000);

    } catch (err: unknown) {
      setErrorMsg((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" onClick={() => router.back()} className="h-9 w-9 bg-white">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Add New Teacher</h1>
              <p className="text-sm text-slate-500 mt-1">Creates auth account, profile, assigns Teacher role, and teacher record.</p>
            </div>
          </div>
        </div>

        {errorMsg && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg border border-red-100 text-sm font-medium">{errorMsg}</div>
        )}
        {successMsg && (
          <div className="bg-emerald-50 text-emerald-700 p-4 rounded-lg border border-emerald-100 text-sm font-medium">{successMsg}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card className="border-0 shadow-sm">
            <CardHeader className="border-b border-slate-100 pb-4">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <User className="w-5 h-5 text-sd-primary" />Teacher Information
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <FormField label="Full Name" required>
                <FormInput required name="full_name" value={formData.full_name} onChange={handleChange} placeholder="Full name with titles" />
              </FormField>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField label="NIK" required>
                  <FormInput required name="nik" value={formData.nik} onChange={handleChange} placeholder="Nomor Induk Kependudukan" className="font-mono" />
                </FormField>
                <FormField label="Gender" required>
                  <FormSelect required name="gender" value={formData.gender} onChange={handleChange}>
                    <option value="">Select gender...</option>
                    <option value="L">Male (L)</option>
                    <option value="P">Female (P)</option>
                  </FormSelect>
                </FormField>
              </div>
              <FormField label="Status">
                <FormSelect name="status" value={formData.status} onChange={handleChange}>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="On Leave">On Leave</option>
                  <option value="Resigned">Resigned</option>
                </FormSelect>
              </FormField>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardHeader className="border-b border-slate-100 pb-4">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Mail className="w-5 h-5 text-sd-primary" />Login Credentials
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <p className="text-xs text-slate-400 bg-slate-50 p-3 rounded-lg border">
                These credentials will be used by the teacher to log in to the system.
              </p>
              <FormField label="Email" required>
                <FormInput required type="email" name="email" value={formData.email} onChange={handleChange} placeholder="teacher@school.edu" />
              </FormField>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField label="Password" required>
                  <FormInput required type="password" name="password" value={formData.password} onChange={handleChange} placeholder="Min. 6 characters" />
                </FormField>
                <FormField label="Confirm Password" required>
                  <FormInput required type="password" name="confirm_password" value={formData.confirm_password} onChange={handleChange} placeholder="Repeat password" />
                </FormField>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => router.back()} className="bg-white">Cancel</Button>
            <Button type="submit" disabled={loading} className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm min-w-[140px]">
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <KeyRound className="w-4 h-4 mr-2" />}
              {loading ? "Creating..." : "Create Teacher"}
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
