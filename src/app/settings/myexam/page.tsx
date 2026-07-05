"use client";

import { useState, useEffect } from "react";
import AppLayout from "@/components/layout/app-layout";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { RoleGuard } from "@/components/auth/role-guard";
import { PermissionService } from "@/lib/permissions/permission-service";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { FormField } from "@/components/shared/form-fields";
import { Button } from "@/components/ui/button";
import { MockSettingsService } from "@/lib/services/mock-settings-service";

export default function MyExamSettingsPage() {
  const [formData, setFormData] = useState({
    randomQuestions: true,
    randomOptions: true,
    autoSubmit: true,
    strictMode: false,
  });

  useEffect(() => {
    MockSettingsService.getMyExamSettings().then(setFormData);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: checked }));
  };

  const handleSave = async () => {
    await MockSettingsService.saveSettings("MyExam", formData);
    alert("Settings saved!");
  };

  return (
    <RoleGuard requiredAction={PermissionService.ACTIONS.VIEW}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="MyExam Engine Settings"
            description="Configure global rules for online assessments."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "Settings", href: "/settings" },
              { label: "MyExam" },
            ]}
          />

          <Card>
            <CardHeader>
              <CardTitle>Default Exam Behaviors</CardTitle>
              <CardDescription>These settings will be applied by default to all new exams unless overridden.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">

               <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="randomQuestions"
                      name="randomQuestions"
                      checked={formData.randomQuestions}
                      onChange={handleChange}
                      className="rounded border-slate-300 text-sd-primary focus:ring-sd-primary"
                    />
                    <label htmlFor="randomQuestions" className="text-sm text-slate-700">Randomize Questions by default</label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="randomOptions"
                      name="randomOptions"
                      checked={formData.randomOptions}
                      onChange={handleChange}
                      className="rounded border-slate-300 text-sd-primary focus:ring-sd-primary"
                    />
                    <label htmlFor="randomOptions" className="text-sm text-slate-700">Randomize Options by default</label>
                  </div>
                   <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="autoSubmit"
                      name="autoSubmit"
                      checked={formData.autoSubmit}
                      onChange={handleChange}
                      className="rounded border-slate-300 text-sd-primary focus:ring-sd-primary"
                    />
                    <label htmlFor="autoSubmit" className="text-sm text-slate-700">Auto-submit when time expires</label>
                  </div>
              </div>

               <FormField label="Security & Proctoring" className="mt-6 border-t pt-4">
                  <div className="flex items-center space-x-2 mt-2">
                    <input
                      type="checkbox"
                      id="strictMode"
                      name="strictMode"
                      checked={formData.strictMode}
                      onChange={handleChange}
                      className="rounded border-slate-300 text-sd-primary focus:ring-sd-primary"
                    />
                    <label htmlFor="strictMode" className="text-sm text-slate-700">Enable Strict Mode (Blocks leaving full screen, disables copy/paste globally)</label>
                  </div>
              </FormField>

              <div className="pt-4 flex justify-end">
                <Button variant="default" onClick={handleSave}>Save Changes</Button>
              </div>
            </CardContent>
          </Card>
        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}
