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

export default function IntegrationsSettingsPage() {
  const [formData, setFormData] = useState({
    dapodikUrl: "",
    dapodikToken: "",
    enableAutoSync: false,
  });

  useEffect(() => {
    MockSettingsService.getIntegrationSettings().then(setFormData);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    const val = type === "checkbox" ? checked : value;
    setFormData((prev) => ({ ...prev, [name]: val }));
  };

  const handleSave = async () => {
    await MockSettingsService.saveSettings("Integrations", formData);
    alert("Settings saved!");
  };

  return (
    <RoleGuard requiredAction={PermissionService.ACTIONS.VIEW}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="Integrations"
            description="Manage external API connections and webhooks."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "Settings", href: "/settings" },
              { label: "Integrations" },
            ]}
          />

          <Card>
            <CardHeader>
              <CardTitle>Dapodik Synchronization</CardTitle>
              <CardDescription>Configure connection to the national education database.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
               <FormField label="Dapodik API Endpoint">
                  <FormInput
                    name="dapodikUrl"
                    value={formData.dapodikUrl}
                    onChange={handleChange}
                  />
                </FormField>

                <FormField label="Integration Token">
                  <FormInput
                    name="dapodikToken"
                    type="password"
                    value={formData.dapodikToken}
                    onChange={handleChange}
                  />
                </FormField>

               <div className="space-y-3 mt-4">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="enableAutoSync"
                      name="enableAutoSync"
                      checked={formData.enableAutoSync}
                      onChange={handleChange}
                      className="rounded border-slate-300 text-sd-primary focus:ring-sd-primary"
                    />
                    <label htmlFor="enableAutoSync" className="text-sm text-slate-700">Enable Nightly Auto-Sync (Downloads latest student data)</label>
                  </div>
              </div>

              <div className="pt-4 flex justify-end gap-2">
                <Button variant="outline">Test Connection</Button>
                <Button variant="default" onClick={handleSave}>Save Changes</Button>
              </div>
            </CardContent>
          </Card>
        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}
