"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import AppLayout from "@/components/layout/app-layout";
import { RoleGuard } from "@/components/auth/role-guard";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import PackageQuestionsList from "@/components/myexam/package-questions-list";
import { MockMyExamService } from "@/lib/services/mock-myexam-service";
import { ROLES } from "@/lib/permissions/permission-constants";

export default function ExamPackageDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<"settings" | "questions">("questions");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    duration_minutes: 60,
    randomize_questions: false,
    randomize_options: false,
    show_result_after_submit: false,
    status: "Draft",
  });

  useEffect(() => {
    let isMounted = true;

    const loadPackage = async () => {
      setLoading(true);
      setError(null);

      try {
        const data = await MockMyExamService.getPackageById(id);
        if (isMounted) {
          if (data) {
            setFormData({
              title: data.title,
              description: data.description || "",
              duration_minutes: data.duration_minutes,
              randomize_questions: data.randomize_questions,
              randomize_options: data.randomize_options,
              show_result_after_submit: data.show_result_after_submit,
              status: data.status,
            });
          } else {
            setError("Package not found");
          }
          setLoading(false);
        }
      } catch (_) {
        if (isMounted) {
          setError("Error loading package details");
          setLoading(false);
        }
      }
    };

    loadPackage();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target as HTMLInputElement;
    const checked = (e.target as HTMLInputElement).checked;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : type === "number" ? Number(value) : value,
    }));
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      await MockMyExamService.updatePackage(id, {
        title: formData.title,
        description: formData.description,
        duration_minutes: formData.duration_minutes,
        randomize_questions: formData.randomize_questions,
        randomize_options: formData.randomize_options,
        show_result_after_submit: formData.show_result_after_submit,
        status: formData.status,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <RoleGuard allowedRoles={[ROLES.SUPER_ADMIN, ROLES.TEACHER, ROLES.PRINCIPAL]}>
        <AppLayout>
          <PageContainer>
            <div className="flex items-center justify-center min-h-[400px]">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sd-primary"></div>
            </div>
          </PageContainer>
        </AppLayout>
      </RoleGuard>
    );
  }

  return (
    <RoleGuard allowedRoles={[ROLES.SUPER_ADMIN, ROLES.TEACHER, ROLES.PRINCIPAL]}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title={formData.title || "Exam Package"}
            description="Manage package settings and questions."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "MyExam", href: "/myexam/packages" },
              { label: "Packages", href: "/myexam/packages" },
              { label: "Details" },
            ]}
          />

          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-md text-sm">
              {error}
            </div>
          )}

          <div className="bg-white rounded-lg border border-slate-200 overflow-hidden mb-6">
            <div className="flex border-b border-slate-200">
              <button
                className={`px-6 py-3 text-sm font-medium ${
                  activeTab === "questions"
                    ? "border-b-2 border-sd-primary text-sd-primary"
                    : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                }`}
                onClick={() => setActiveTab("questions")}
              >
                Questions Builder
              </button>
              <button
                className={`px-6 py-3 text-sm font-medium ${
                  activeTab === "settings"
                    ? "border-b-2 border-sd-primary text-sd-primary"
                    : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                }`}
                onClick={() => setActiveTab("settings")}
              >
                Package Settings
              </button>
            </div>

            <div className="p-6">
              {activeTab === "settings" && (
                <form onSubmit={handleSaveSettings} className="space-y-4 max-w-2xl">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Title <span className="text-red-500">*</span>
                    </label>
                    <Input
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Description
                    </label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      className="w-full flex min-h-[80px] w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Duration (Minutes) <span className="text-red-500">*</span>
                    </label>
                    <Input
                      type="number"
                      name="duration_minutes"
                      value={formData.duration_minutes}
                      onChange={handleChange}
                      min="1"
                      required
                    />
                  </div>

                  <div className="space-y-3 pt-2">
                    <label className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        name="randomize_questions"
                        checked={formData.randomize_questions}
                        onChange={handleChange}
                        className="h-4 w-4 rounded border-slate-300 text-sd-primary focus:ring-sd-primary"
                      />
                      <span className="text-sm font-medium text-slate-700">Randomize Questions</span>
                    </label>

                    <label className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        name="randomize_options"
                        checked={formData.randomize_options}
                        onChange={handleChange}
                        className="h-4 w-4 rounded border-slate-300 text-sd-primary focus:ring-sd-primary"
                      />
                      <span className="text-sm font-medium text-slate-700">Randomize Options</span>
                    </label>

                    <label className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        name="show_result_after_submit"
                        checked={formData.show_result_after_submit}
                        onChange={handleChange}
                        className="h-4 w-4 rounded border-slate-300 text-sd-primary focus:ring-sd-primary"
                      />
                      <span className="text-sm font-medium text-slate-700">Show Result After Submit</span>
                    </label>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Status
                    </label>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleChange}
                      className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2"
                    >
                      <option value="Draft">Draft</option>
                      <option value="Active">Active</option>
                      <option value="Archived">Archived</option>
                    </select>
                  </div>

                  <div className="pt-4">
                    <Button
                      type="submit"
                      className="bg-sd-primary text-white hover:bg-sd-primary/90"
                      disabled={saving}
                    >
                      {saving ? "Saving..." : "Save Settings"}
                    </Button>
                  </div>
                </form>
              )}

              {activeTab === "questions" && (
                <PackageQuestionsList packageId={id} />
              )}
            </div>
          </div>
        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}
