"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import AppLayout from "@/components/layout/app-layout";
import { supabase } from "@/lib/supabase-client";
import { ChevronLeft, Save, User, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function NewTeacherPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [formData, setFormData] = useState({
    nip: "",
    full_name: "",
    gender: "",
    status: "Active",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const { error } = await supabase
        .from("teachers")
        .insert([{
          nip: formData.nip,
          full_name: formData.full_name,
          gender: formData.gender,
          status: formData.status
        }]);

      if (error) throw new Error(error.message);

      router.push("/academic/teachers");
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
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Add New Teacher</h1>
              <p className="text-sm text-slate-500 mt-1">Register a new teacher in the system.</p>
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

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">NIP <span className="text-red-500">*</span></label>
                <Input required name="nip" value={formData.nip} onChange={handleChange} placeholder="Nomor Induk Pegawai" className="bg-slate-50 focus-visible:ring-sd-primary font-mono" />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Full Name <span className="text-red-500">*</span></label>
                <Input required name="full_name" value={formData.full_name} onChange={handleChange} placeholder="Enter full name with titles" className="bg-slate-50 focus-visible:ring-sd-primary" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Gender <span className="text-red-500">*</span></label>
                  <select required name="gender" value={formData.gender} onChange={handleChange} className="w-full h-10 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sd-primary text-slate-700">
                    <option value="">Select Gender</option>
                    <option value="L">Male (L)</option>
                    <option value="P">Female (P)</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Status <span className="text-red-500">*</span></label>
                  <select required name="status" value={formData.status} onChange={handleChange} className="w-full h-10 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sd-primary text-slate-700">
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="On Leave">On Leave</option>
                    <option value="Resigned">Resigned</option>
                  </select>
                </div>
              </div>

            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => router.back()} className="bg-white">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm min-w-[120px]">
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              {loading ? "Saving..." : "Save Teacher"}
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}