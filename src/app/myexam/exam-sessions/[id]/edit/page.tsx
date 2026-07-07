"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import AppLayout from "@/components/layout/app-layout";
import { supabase } from "@/lib/supabase-client";
import { ChevronLeft, Save, Clock, Loader2, ToggleLeft } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FormField, FormInput, FormSelect } from "@/components/shared/form-fields";

export default function ExamSessionEditPage() {
  const { id: sessionId } = useParams() as { id: string };
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [examPackages, setExamPackages] = useState<{ id: string; title: string }[]>([]);
  const [formData, setFormData] = useState({
    exam_package_id: "",
    session_name: "",
    session_type: "Regular",
    start_at: "",
    end_at: "",
    is_active: false,
  });

  useEffect(() => {
    const load = async () => {
      const [sesRes, pkgRes] = await Promise.all([
        supabase
          .from("exam_sessions")
          .select("id, session_name, session_type, start_at, end_at, is_active, exam_package_id")
          .eq("id", sessionId)
          .single(),
        supabase.from("exam_packages").select("id, title").order("title"),
      ]);

      if (pkgRes.data) setExamPackages(pkgRes.data);
      if (sesRes.data) {
        const s = sesRes.data;
        setFormData({
          exam_package_id: s.exam_package_id ?? "",
          session_name: s.session_name ?? "",
          session_type: s.session_type ?? "Regular",
          start_at: s.start_at ? new Date(s.start_at).toISOString().slice(0, 16) : "",
          end_at: s.end_at ? new Date(s.end_at).toISOString().slice(0, 16) : "",
          is_active: s.is_active ?? false,
        });
      } else {
        setErrorMsg("Session not found.");
      }
      setFetching(false);
    };
    load();
  }, [sessionId]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData({
      ...formData,
      [name]:
        type === "checkbox"
          ? (e.target as HTMLInputElement).checked
          : value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    try {
      const { error } = await supabase
        .from("exam_sessions")
        .update({
          exam_package_id: formData.exam_package_id || null,
          session_name: formData.session_name,
          session_type: formData.session_type,
          start_at: formData.start_at || null,
          end_at: formData.end_at || null,
          is_active: formData.is_active,
        })
        .eq("id", sessionId);

      if (error) throw new Error(error.message);
      router.push("/myexam/exam-sessions");
    } catch (err: unknown) {
      setErrorMsg((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center py-24">
          <Loader2 className="w-8 h-8 animate-spin text-sd-primary" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="icon"
            onClick={() => router.back()}
            className="h-9 w-9 bg-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Edit Exam Session
            </h1>
            <p className="text-sm text-slate-500">
              Update session details and schedule.
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg border border-red-100 text-sm">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card className="border-0 shadow-sm">
            <CardHeader className="border-b border-slate-100 pb-4">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Clock className="w-5 h-5 text-sd-primary" />
                Session Details
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <FormField label="Session Name" required>
                <FormInput
                  required
                  name="session_name"
                  value={formData.session_name}
                  onChange={handleChange}
                  placeholder="e.g. Midterm — Class 5A"
                />
              </FormField>
              <FormField label="Exam Package">
                <FormSelect
                  name="exam_package_id"
                  value={formData.exam_package_id}
                  onChange={handleChange}
                >
                  <option value="">Select exam package...</option>
                  {examPackages.map((ep) => (
                    <option key={ep.id} value={ep.id}>
                      {ep.title}
                    </option>
                  ))}
                </FormSelect>
              </FormField>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField label="Session Type">
                  <FormSelect
                    name="session_type"
                    value={formData.session_type}
                    onChange={handleChange}
                  >
                    <option value="Regular">Regular</option>
                    <option value="Remedial">Remedial</option>
                    <option value="Susulan">Susulan</option>
                  </FormSelect>
                </FormField>
                <FormField label="Start Date/Time">
                  <FormInput
                    type="datetime-local"
                    name="start_at"
                    value={formData.start_at}
                    onChange={handleChange}
                  />
                </FormField>
                <FormField label="End Date/Time">
                  <FormInput
                    type="datetime-local"
                    name="end_at"
                    value={formData.end_at}
                    onChange={handleChange}
                  />
                </FormField>
              </div>
              <FormField label="Session Status">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    name="is_active"
                    checked={formData.is_active}
                    onChange={handleChange}
                    className="w-4 h-4 rounded border-slate-300 text-sd-primary"
                  />
                  <span className="flex items-center gap-2 text-sm text-slate-700">
                    <ToggleLeft className="w-4 h-4 text-slate-400" />
                    Active (students can access this session)
                  </span>
                </label>
              </FormField>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              className="bg-white"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-sd-primary hover:bg-sd-primary/90 text-white min-w-[140px]"
              data-testid="save-session-btn"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              {loading ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
