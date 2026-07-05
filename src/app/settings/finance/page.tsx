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

export default function FinanceSettingsPage() {
  const [formData, setFormData] = useState({
    lateFee: "",
    autoHideReport: true,
    autoReceipt: true,
  });

  useEffect(() => {
    MockSettingsService.getFinanceSettings().then(setFormData);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    const val = type === "checkbox" ? checked : value;
    setFormData((prev) => ({ ...prev, [name]: val }));
  };

  const handleSave = async () => {
    await MockSettingsService.saveSettings("Finance", formData);
    alert("Settings saved!");
  };

  return (
    <RoleGuard requiredAction={PermissionService.ACTIONS.VIEW}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="Finance Settings"
            description="Billing, rules, and payment gateways."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "Settings", href: "/settings" },
              { label: "Finance" },
            ]}
          />

          <Card>
            <CardHeader>
              <CardTitle>Billing Rules</CardTitle>
              <CardDescription>Configure automation and enforcement for tuition fees.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">

              <FormField label="Late Fee Penalty (%)">
                <FormInput
                  name="lateFee"
                  type="number"
                  value={formData.lateFee}
                  onChange={handleChange}
                  placeholder="0 for no penalty"
                />
              </FormField>

               <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="autoHideReport"
                      name="autoHideReport"
                      checked={formData.autoHideReport}
                      onChange={handleChange}
                      className="rounded border-slate-300 text-sd-primary focus:ring-sd-primary"
                    />
                    <label htmlFor="autoHideReport" className="text-sm text-slate-700">Auto-hide report cards for students with outstanding balances</label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="autoReceipt"
                      name="autoReceipt"
                      checked={formData.autoReceipt}
                      onChange={handleChange}
                      className="rounded border-slate-300 text-sd-primary focus:ring-sd-primary"
                    />
                    <label htmlFor="autoReceipt" className="text-sm text-slate-700">Auto-generate receipt numbers on successful payment</label>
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
