"use client";
import AppLayout from "@/components/layout/app-layout";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { RoleGuard } from "@/components/auth/role-guard";
import { PermissionService } from "@/lib/permissions/permission-service";
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import Link from "next/link";
import {
  Settings,
  GraduationCap,
  Wallet,
  MessageSquare,
  Bot,
  FileEdit,
  ShieldCheck,
  Link as LinkIcon
} from "lucide-react";

const SETTINGS_SECTIONS = [
  {
    id: "general",
    title: "General Settings",
    description: "School profile, active periods, and system preferences.",
    icon: Settings,
    href: "/settings/general",
    color: "text-blue-500",
    bgColor: "bg-blue-50",
  },
  {
    id: "academic",
    title: "Academic Setup",
    description: "Curriculum structure, grading rules, and report card formats.",
    icon: GraduationCap,
    href: "/settings/academic",
    color: "text-emerald-500",
    bgColor: "bg-emerald-50",
  },
  {
    id: "finance",
    title: "Finance & Billing",
    description: "Payment gateways, fee structures, and accounting rules.",
    icon: Wallet,
    href: "/settings/finance",
    color: "text-amber-500",
    bgColor: "bg-amber-50",
  },
  {
    id: "communication",
    title: "Communication",
    description: "Email templates, SMS gateways, and notification rules.",
    icon: MessageSquare,
    href: "/settings/communication",
    color: "text-purple-500",
    bgColor: "bg-purple-50",
  },
  {
    id: "ai",
    title: "AI Configuration",
    description: "Model selection, API keys, and prompt templates.",
    icon: Bot,
    href: "/settings/ai",
    color: "text-indigo-500",
    bgColor: "bg-indigo-50",
  },
  {
    id: "myexam",
    title: "MyExam Engine",
    description: "Security rules, default behaviors, and proctoring.",
    icon: FileEdit,
    href: "/settings/myexam",
    color: "text-rose-500",
    bgColor: "bg-rose-50",
  },
  {
    id: "security",
    title: "Security & Access",
    description: "Role permissions, audit logs, and authentication policies.",
    icon: ShieldCheck,
    href: "/settings/security",
    color: "text-slate-500",
    bgColor: "bg-slate-50",
  },
  {
    id: "integrations",
    title: "Integrations",
    description: "Third-party APIs, webhooks, and external services.",
    icon: LinkIcon,
    href: "/settings/integrations",
    color: "text-cyan-500",
    bgColor: "bg-cyan-50",
  },
];

export default function SettingsDashboard() {
  return (
    <RoleGuard requiredAction={PermissionService.ACTIONS.VIEW}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="System Settings"
            description="Manage all core configurations for the Triple S platform."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "Settings" },
            ]}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {SETTINGS_SECTIONS.map((section) => {
              const Icon = section.icon;
              return (
                <Link key={section.id} href={section.href} className="block group">
                  <Card className="h-full transition-all duration-200 hover:shadow-md hover:border-sd-primary/50 group-hover:-translate-y-1">
                    <CardHeader className="pb-3">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${section.bgColor} group-hover:scale-110 transition-transform`}>
                          <Icon className={`w-5 h-5 ${section.color}`} />
                        </div>
                        <CardTitle className="text-base group-hover:text-sd-primary transition-colors">
                          {section.title}
                        </CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="text-sm">
                        {section.description}
                      </CardDescription>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}
