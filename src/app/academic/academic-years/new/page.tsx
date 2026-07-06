"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import AppLayout from "@/components/layout/app-layout";
import { supabase } from "@/lib/supabase-client";
import { ChevronLeft, Save, CalendarDays, Loader as Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FormField, FormInput } from "@/components/shared/form-fields";

export default function NewAcademicYearPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [formData, setFormData] = useState({ name: "", start_date: "", end_date: "" });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    try {
      const { error } = await supabase.from("academic_years").insert([{
        name: formData.name,
        start_date: formData.start_date || null,
        end_date: formData.end_date || null,
        is_active: false,
      }]);
      if (error) throw new Error(error.message);
      router.push("/academic/academic-years");
    } catch (err: unknown) { setErrorMsg((err as Error).message); }
    finally { setLoading(false); }
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => router.back()} className="h-9 w-9 bg-white"><ChevronLeft className="h-4 w-4" /></Button>
          <div><h1 className="text-2xl font-bold text-slate-900">Add Academic Year</h1><p className="text-sm text-slate-500 mt-1">Create a new academic year.</p></div>
        </div>
        {errorMsg && <div className="bg-red-50 text-red-600 p-4 rounded-lg border border-red-100 text-sm">{errorMsg}</div>}
        <form onSubmit={handleSubmit} className="space-y-6">
          <Card className="border-0 shadow-sm">
            <CardHeader className="border-b border-slate-100 pb-4">
              <CardTitle className="text-lg font-semibold flex items-center gap-2"><CalendarDays className="w-5 h-5 text-sd-primary" />Academic Year Details</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <FormField label="Name" required><FormInput required name="name" value={formData.name} onChange={handleChange} placeholder="e.g. 2025/2026" /></FormField>
              <div className="grid grid-cols-2 gap-4">
                <FormField label="Start Date"><FormInput type="date" name="start_date" value={formData.start_date} onChange={handleChange} /></FormField>
                <FormField label="End Date"><FormInput type="date" name="end_date" value={formData.end_date} onChange={handleChange} /></FormField>
              </div>
            </CardContent>
          </Card>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => router.back()} className="bg-white">Cancel</Button>
            <Button type="submit" disabled={loading} className="bg-sd-primary hover:bg-sd-primary/90 text-white min-w-[120px]">
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}{loading ? "Saving..." : "Save"}
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
