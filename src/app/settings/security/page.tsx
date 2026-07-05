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

export default function SecuritySettingsPage() {
  const [formData, setFormData] = useState({
    sessionTimeout: "",
    enforceMFA: false,
    enableAudit: true,
  });

  useEffect(() => {
    MockSettingsService.getSecuritySettings().then(setFormData);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    const val = type === "checkbox" ? checked : value;
    setFormData((prev) => ({ ...prev, [name]: val }));
  };

  const handleSave = async () => {
    await MockSettingsService.saveSettings("Security", formData);
    alert("Settings saved!");
  };

  return (
    <RoleGuard requiredAction={PermissionService.ACTIONS.VIEW}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="Security & Access"
            description="Manage authentication policies and audit rules."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "Settings", href: "/settings" },
              { label: "Security" },
            ]}
          />

          <Card>
            <CardHeader>
              <CardTitle>Authentication Policy</CardTitle>
              <CardDescription>Configure password rules and session management.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
               <FormField label="Session Timeout (Minutes)">
                  <FormInput
                    name="sessionTimeout"
                    type="number"
                    value={formData.sessionTimeout}
                    onChange={handleChange}
                  />
                </FormField>

               <div className="space-y-3 mt-4">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="enforceMFA"
                      name="enforceMFA"
                      checked={formData.enforceMFA}
                      onChange={handleChange}
                      className="rounded border-slate-300 text-sd-primary focus:ring-sd-primary"
                    />
                    <label htmlFor="enforceMFA" className="text-sm text-slate-700">Enforce Multi-Factor Authentication (MFA) for Admin roles</label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="enableAudit"
                      name="enableAudit"
                      checked={formData.enableAudit}
                      onChange={handleChange}
                      className="rounded border-slate-300 text-sd-primary focus:ring-sd-primary"
                    />
                    <label htmlFor="enableAudit" className="text-sm text-slate-700">Enable Detailed Audit Logging (Write operations only)</label>
                  </div>
              </div>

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
