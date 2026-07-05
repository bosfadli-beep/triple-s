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

export default function AISettingsPage() {
  const [formData, setFormData] = useState({
    defaultModel: "OpenAI (GPT-4o)",
    apiKey: "",
    enableAIQuestions: true,
    enableAIFeedback: true,
  });

  useEffect(() => {
    MockSettingsService.getAISettings().then(setFormData);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;
    const val = type === "checkbox" ? (e.target as HTMLInputElement).checked : value;
    setFormData((prev) => ({ ...prev, [name]: val }));
  };

  const handleSave = async () => {
    await MockSettingsService.saveSettings("AI", formData);
    alert("Settings saved!");
  };

  return (
    <RoleGuard requiredAction={PermissionService.ACTIONS.VIEW}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="AI Configuration"
            description="Manage LLM providers and AI feature toggles."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "Settings", href: "/settings" },
              { label: "AI Configuration" },
            ]}
          />

          <Card>
            <CardHeader>
              <CardTitle>Provider Settings</CardTitle>
              <CardDescription>Configure the primary AI model used for generation and analysis.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
               <FormField label="Default Model">
                   <select
                     name="defaultModel"
                     value={formData.defaultModel}
                     onChange={handleChange}
                     className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sd-primary text-slate-700"
                   >
                     <option>OpenAI (GPT-4o)</option>
                     <option>Anthropic (Claude 3.5 Sonnet)</option>
                     <option>Google (Gemini 1.5 Pro)</option>
                   </select>
                </FormField>

                <FormField label="API Key">
                  <FormInput
                    name="apiKey"
                    type="password"
                    value={formData.apiKey}
                    onChange={handleChange}
                  />
                </FormField>

               <div className="space-y-3 mt-4">
                  <h4 className="text-sm font-semibold text-slate-900">Feature Toggles</h4>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="enableAIQuestions"
                      name="enableAIQuestions"
                      checked={formData.enableAIQuestions}
                      onChange={handleChange}
                      className="rounded border-slate-300 text-sd-primary focus:ring-sd-primary"
                    />
                    <label htmlFor="enableAIQuestions" className="text-sm text-slate-700">Enable AI Question Generation in MyExam</label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="enableAIFeedback"
                      name="enableAIFeedback"
                      checked={formData.enableAIFeedback}
                      onChange={handleChange}
                      className="rounded border-slate-300 text-sd-primary focus:ring-sd-primary"
                    />
                    <label htmlFor="enableAIFeedback" className="text-sm text-slate-700">Enable AI Automated Feedback for Essay Answers</label>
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
