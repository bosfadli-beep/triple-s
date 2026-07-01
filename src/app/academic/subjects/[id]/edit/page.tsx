"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import AppLayout from "@/components/layout/app-layout";
import { supabase } from "@/lib/supabase-client";
import { ChevronLeft, Save, BookOpen, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function EditSubjectPage() {
  const router = useRouter();
  const { id } = useParams() as { id: string };
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [formData, setFormData] = useState({
    code: "",
    name: "",
    status: "Active",
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const { data, error } = await supabase
          .from("subjects")
          .select("*")
          .eq("id", id)
          .single();

        if (error) throw new Error(error.message);
        if (data) {
          setFormData({
            code: data.code,
            name: data.name,
            status: data.status,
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
        .from("subjects")
        .update({
          code: formData.code,
          name: formData.name,
          status: formData.status
        })
        .eq("id", id);

      if (error) throw new Error(error.message);

      router.push("/academic/subjects");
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
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" onClick={() => router.back()} className="h-9 w-9 bg-white">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Edit Subject</h1>
              <p className="text-sm text-slate-500 mt-1">Update academic subject details.</p>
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
                <BookOpen className="w-5 h-5 text-sd-primary" />
                Subject Details
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Code <span className="text-red-500">*</span></label>
                  <Input required name="code" value={formData.code} onChange={handleChange} placeholder="e.g. MAT" className="bg-slate-50 focus-visible:ring-sd-primary uppercase" />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Status <span className="text-red-500">*</span></label>
                  <select required name="status" value={formData.status} onChange={handleChange} className="w-full h-10 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sd-primary text-slate-700">
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Name <span className="text-red-500">*</span></label>
                <Input required name="name" value={formData.name} onChange={handleChange} placeholder="e.g. Mathematics" className="bg-slate-50 focus-visible:ring-sd-primary" />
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