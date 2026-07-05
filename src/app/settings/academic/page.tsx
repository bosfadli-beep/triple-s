"use client";

import { useState, useEffect } from "react";
import AppLayout from "@/components/layout/app-layout";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { RoleGuard } from "@/components/auth/role-guard";
import { PermissionService } from "@/lib/permissions/permission-service";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { FormField, FormInput } from "@/components/shared/form-fields";
import { Button } from "@/components/ui/button";
import { MockSettingsService } from "@/lib/services/mock-settings-service";

export default function AcademicSettingsPage() {
  const [formData, setFormData] = useState({
    kktp: "",
    gradingScale: "0-100 (Standard)",
    enableP5: true,
  });

  useEffect(() => {
    MockSettingsService.getAcademicSettings().then(setFormData);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;
    const val = type === "checkbox" ? (e.target as HTMLInputElement).checked : value;
    setFormData((prev) => ({ ...prev, [name]: val }));
  };

  const handleSave = async () => {
    await MockSettingsService.saveSettings("Academic", formData);
    alert("Settings saved!");
  };

  return (
    <RoleGuard requiredAction={PermissionService.ACTIONS.VIEW}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="Academic Setup"
            description="Curriculum and grading rules."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "Settings", href: "/settings" },
              { label: "Academic" },
            ]}
          />

          <Card>
            <CardHeader>
              <CardTitle>Grading & Assessment Configuration</CardTitle>
              <CardDescription>Set default criteria for academic scoring.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField label="Default Minimum Passing Score (KKTP)" required>
                  <FormInput
                    name="kktp"
                    type="number"
                    value={formData.kktp}
                    onChange={handleChange}
                    placeholder="e.g. 75"
                  />
                </FormField>
                <FormField label="Grading Scale Format">
                   <select
                     name="gradingScale"
                     value={formData.gradingScale}
                     onChange={handleChange}
                     className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sd-primary text-slate-700"
                   >
                     <option>0-100 (Standard)</option>
                     <option>0.0 - 4.0 (GPA)</option>
                     <option>A-F (Letter)</option>
                   </select>
                </FormField>
              </div>

              <FormField label="Kurikulum Merdeka Settings">
                  <div className="flex items-center space-x-2 mt-2">
                    <input
                      type="checkbox"
                      id="enableP5"
                      name="enableP5"
                      checked={formData.enableP5}
                      onChange={handleChange}
                      className="rounded border-slate-300 text-sd-primary focus:ring-sd-primary"
                    />
                    <label htmlFor="enableP5" className="text-sm text-slate-700">Enable P5 (Projek Penguatan Profil Pelajar Pancasila) Reporting</label>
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
