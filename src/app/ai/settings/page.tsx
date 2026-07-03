"use client";

import AppLayout from "@/components/layout/app-layout";
import { RoleGuard } from "@/components/auth/role-guard";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Settings, ShieldCheck, Zap } from "lucide-react";

export default function AISettingsPage() {
  return (
    <RoleGuard allowedRoles={["Admin"]}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="AI Configuration"
            description="Manage global settings for the AI Center."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "AI Center", href: "/ai" },
              { label: "Settings" },
            ]}
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card className="border-0 shadow-sm">
                <CardHeader className="border-b border-slate-100 pb-4">
                  <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <Settings className="w-5 h-5 text-sd-primary" />
                    Global Constraints
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-50 pb-4">
                    <div>
                      <h4 className="font-semibold text-slate-900">Enforce Safe Mode</h4>
                      <p className="text-sm text-slate-500">Inject pedagogical guardrails into all outgoing prompts automatically.</p>
                    </div>
                    <div className="w-12 h-6 bg-emerald-500 rounded-full flex items-center px-1 justify-end cursor-pointer">
                      <div className="w-4 h-4 bg-white rounded-full"></div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-50 pb-4">
                    <div>
                      <h4 className="font-semibold text-slate-900">Require Human Review</h4>
                      <p className="text-sm text-slate-500">Route all generated content to a staging table for teacher approval before saving to production modules.</p>
                    </div>
                    <div className="w-12 h-6 bg-emerald-500 rounded-full flex items-center px-1 justify-end cursor-pointer">
                      <div className="w-4 h-4 bg-white rounded-full"></div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-slate-900">Strict JSON Outputs</h4>
                      <p className="text-sm text-slate-500">Force LLM endpoints to strictly output parsable JSON to prevent UI injection breaks.</p>
                    </div>
                    <div className="w-12 h-6 bg-emerald-500 rounded-full flex items-center px-1 justify-end cursor-pointer">
                      <div className="w-4 h-4 bg-white rounded-full"></div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="border-0 shadow-sm bg-gradient-to-br from-slate-900 to-sd-primary text-white">
                <CardHeader className="border-b border-white/10 pb-4">
                  <CardTitle className="text-lg font-semibold flex items-center gap-2 text-white">
                    <ShieldCheck className="w-5 h-5 text-sd-accent" />
                    System Status
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="flex flex-col items-center justify-center text-center py-4">
                     <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center mb-4">
                       <Zap className="w-8 h-8 text-emerald-400" />
                     </div>
                     <h3 className="font-bold text-lg mb-1">All Systems Operational</h3>
                     <p className="text-sm text-white/70">Connections to LLM providers are stable and authorized.</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}
