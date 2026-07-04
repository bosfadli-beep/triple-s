"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import AppLayout from "@/components/layout/app-layout";
import { supabase } from "@/lib/supabase-client";
import { ChevronLeft, Save, User, Loader as Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FormField, FormInput, FormSelect } from "@/components/shared/form-fields";

export default function EditTeacherPage() {
  const router = useRouter();
  const { id } = useParams() as { id: string };
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [formData, setFormData] = useState({
    nik: "",
    full_name: "",
    gender: "",
    status: "Active",
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const { data, error } = await supabase
          .from("teachers")
          .select("*")
          .eq("id", id)
          .single();

        if (error) throw new Error(error.message);
        if (data) {
          setFormData({
            nik: data.nik || "",
            full_name: data.full_name || "",
            gender: data.gender || "",
            status: data.is_active === false ? "Inactive" : "Active",
          });
        }
      } catch (err: unknown) {
        setErrorMsg((err as Error).message);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");

    try {
      const { error } = await supabase
        .from("teachers")
        .update({
          nik: formData.nik,
          full_name: formData.full_name,
          gender: formData.gender,
          is_active: formData.status === "Active"
        })
        .eq("id", id);

      if (error) throw new Error(error.message);

      router.push("/academic/teachers");
    } catch (err: unknown) {
      setErrorMsg((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-[50vh]">
          <Loader2 className="w-8 h-8 animate-spin text-sd-primary" />
        </div>
      </AppLayout>
    );
  }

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
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Edit Teacher</h1>
              <p className="text-sm text-slate-500 mt-1">Update teacher information.</p>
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
                <User className="w-5 h-5 text-sd-primary" />
                Teacher Information
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">

              <FormField label="NIK" required>
                <FormInput required name="nik" value={formData.nik} onChange={handleChange} placeholder="Nomor Induk Kependudukan" className="font-mono" />
              </FormField>

              <FormField label="Full Name" required>
                <FormInput required name="full_name" value={formData.full_name} onChange={handleChange} placeholder="Enter full name with titles" />
              </FormField>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField label="Gender" required>
                  <FormSelect required name="gender" value={formData.gender} onChange={handleChange}>
                    <option value="">Select Gender</option>
                    <option value="L">Male (L)</option>
                    <option value="P">Female (P)</option>
                  </FormSelect>
                </FormField>

                <FormField label="Status" required>
                  <FormSelect required name="status" value={formData.status} onChange={handleChange}>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="On Leave">On Leave</option>
                    <option value="Resigned">Resigned</option>
                  </FormSelect>
                </FormField>
              </div>

            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => router.back()} className="bg-white">
              Cancel
            </Button>
            <Button type="submit" disabled={saving} className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm min-w-[120px]">
              {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}