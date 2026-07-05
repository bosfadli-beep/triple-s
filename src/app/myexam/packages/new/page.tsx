"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import AppLayout from "@/components/layout/app-layout";
import { RoleGuard } from "@/components/auth/role-guard";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MockMyExamService } from "@/lib/services/mock-myexam-service";
import { ROLES } from "@/lib/permissions/permission-constants";

export default function NewExamPackagePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    duration_minutes: 60,
    randomize_questions: false,
    randomize_options: false,
    show_result_after_submit: false,
    status: "Draft",
  });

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Use a mocked teacher ID for now since we don't have the auth context here
      const MOCK_TEACHER_ID = "00000000-0000-0000-0000-000000000001";

      const newPackage = await MockMyExamService.createPackage({
        ...formData,
        created_by_teacher_id: MOCK_TEACHER_ID,
        assessment_id: null,
      });

      router.push(`/myexam/packages/${newPackage.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create exam package");
    } finally {
      setLoading(false);
    }
  };

  return (
    <RoleGuard allowedRoles={[ROLES.SUPER_ADMIN, ROLES.TEACHER, ROLES.PRINCIPAL]}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="New Exam Package"
            description="Create a new exam package."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "MyExam", href: "/myexam/packages" },
              { label: "Packages", href: "/myexam/packages" },
              { label: "New" },
            ]}
          />

          <div className="bg-white rounded-lg border border-slate-200 p-6 max-w-2xl">
            {error && (
              <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-md text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Title <span className="text-red-500">*</span>
                </label>
                <Input
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g. Midterm Exam - Mathematics"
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
                  placeholder="Optional description"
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

              <div className="pt-4 flex justify-end space-x-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push("/myexam/packages")}
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-sd-primary text-white hover:bg-sd-primary/90"
                  disabled={loading}
                >
                  {loading ? "Creating..." : "Create Package"}
                </Button>
              </div>
            </form>
          </div>
        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}
