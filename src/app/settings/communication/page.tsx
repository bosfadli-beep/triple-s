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

export default function CommunicationSettingsPage() {
  const [formData, setFormData] = useState({
    smtpHost: "",
    smtpPort: "",
    smtpUser: "",
    smtpPass: "",
  });

  useEffect(() => {
    MockSettingsService.getCommunicationSettings().then(setFormData);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    await MockSettingsService.saveSettings("Communication", formData);
    alert("Settings saved!");
  };

  return (
    <RoleGuard requiredAction={PermissionService.ACTIONS.VIEW}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="Communication"
            description="Email, SMS, and push notification configurations."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "Settings", href: "/settings" },
              { label: "Communication" },
            ]}
          />

          <Card>
            <CardHeader>
              <CardTitle>Email SMTP Provider</CardTitle>
              <CardDescription>Setup outbound email service for system notifications.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField label="SMTP Host">
                  <FormInput
                    name="smtpHost"
                    value={formData.smtpHost}
                    onChange={handleChange}
                  />
                </FormField>
                <FormField label="SMTP Port">
                  <FormInput
                    name="smtpPort"
                    value={formData.smtpPort}
                    onChange={handleChange}
                  />
                </FormField>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <FormField label="SMTP Username">
                  <FormInput
                    name="smtpUser"
                    value={formData.smtpUser}
                    onChange={handleChange}
                  />
                </FormField>
                <FormField label="SMTP Password">
                  <FormInput
                    name="smtpPass"
                    type="password"
                    value={formData.smtpPass}
                    onChange={handleChange}
                  />
                </FormField>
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
