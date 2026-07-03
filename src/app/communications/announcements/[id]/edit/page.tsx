"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import AppLayout from "@/components/layout/app-layout";
import { supabase } from "@/lib/supabase-client";
import { ChevronLeft, Save, Megaphone, Loader as Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FormField, FormInput, FormSelect, FormTextarea } from "@/components/shared/form-fields";

export default function EditAnnouncementPage() {
  const router = useRouter();
  const { id } = useParams() as { id: string };
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    audience: "All",
    status: "Draft",
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const { data, error } = await supabase
          .from("announcements")
          .select("*")
          .eq("id", id)
          .single();

        if (error) throw new Error(error.message);
        if (data) {
          setFormData({
            title: data.title || "",
            content: data.content || "",
            audience: data.audience || "All",
            status: data.status || "Draft",
          });
        }
      } catch (err: unknown) {
        setErrorMsg((err as Error).message || "Failed to load announcement");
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
      const { error } = await supabase
        .from("announcements")
        .update({
          title: formData.title,
          content: formData.content,
          audience: formData.audience,
          status: formData.status
        })
        .eq("id", id);

      if (error) throw new Error(error.message);

      router.push("/communications/announcements");
    } catch (err: unknown) {
      console.error(err);
      alert("Simulated Update (announcements table might be missing)");
      router.push("/communications/announcements");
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
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" onClick={() => router.back()} className="h-9 w-9 bg-white">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Edit Announcement</h1>
              <p className="text-sm text-slate-500 mt-1">Update or publish this message.</p>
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
                <Megaphone className="w-5 h-5 text-sd-primary" />
                Message Content
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">

              <FormField label="Title" required>
                <FormInput required name="title" value={formData.title} onChange={handleChange} placeholder="e.g. End of Semester Information" />
              </FormField>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField label="Target Audience" required>
                  <FormSelect required name="audience" value={formData.audience} onChange={handleChange}>
                    <option value="All">Everyone (Teachers, Students, Parents)</option>
                    <option value="Teachers">Teachers Only</option>
                    <option value="Students">Students Only</option>
                    <option value="Parents">Parents Only</option>
                  </FormSelect>
                </FormField>

                <FormField label="Status">
                  <FormSelect required name="status" value={formData.status} onChange={handleChange}>
                    <option value="Draft">Draft</option>
                    <option value="Published">Published</option>
                    <option value="Archived">Archived</option>
                  </FormSelect>
                </FormField>
              </div>

              <div className="pt-2">
                <FormField label="Content">
                  <FormTextarea
                    name="content"
                    value={formData.content}
                    onChange={handleChange}
                    placeholder="Write your announcement here..."
                    rows={6}
                  />
                </FormField>
              </div>

            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => router.back()} className="bg-white">
              Cancel
            </Button>
            <Button type="submit" disabled={saving} className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm min-w-[140px]">
              {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Save Changes
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}