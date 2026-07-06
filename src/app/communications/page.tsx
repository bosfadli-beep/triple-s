"use client";

import AppLayout from "@/components/layout/app-layout";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Megaphone, Bell, Mail, MessageSquare } from "lucide-react";
import Link from "next/link";

const modules = [
  {
    icon: Megaphone,
    title: "Announcements",
    description: "Post school-wide announcements, notices, and important updates for staff, students, and parents.",
    href: "/communications/announcements",
    colorClass: "text-blue-600",
    bgClass: "bg-blue-50",
    count: null,
    cta: "Manage Announcements",
  },
  {
    icon: Bell,
    title: "Notifications",
    description: "Configure and send push notifications and in-app alerts to targeted user groups.",
    href: "/communications/notifications",
    colorClass: "text-amber-600",
    bgClass: "bg-amber-50",
    count: null,
    cta: "Manage Notifications",
  },
  {
    icon: Mail,
    title: "Messages",
    description: "Internal messaging system for teachers, staff, and administration.",
    href: "/communications/messages",
    colorClass: "text-emerald-600",
    bgClass: "bg-emerald-50",
    count: null,
    cta: "View Messages",
  },
  {
    icon: MessageSquare,
    title: "Parent Communication",
    description: "Send targeted messages and updates directly to parents and guardians.",
    href: "/communications/parent",
    colorClass: "text-violet-600",
    bgClass: "bg-violet-50",
    count: null,
    cta: "Communicate with Parents",
  },
];

export default function CommunicationsPage() {
  return (
    <AppLayout>
      <PageContainer>
        <PageHeader
          title="Communication"
          description="Manage school-wide announcements, messages, and notifications."
          breadcrumbs={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Communication" },
          ]}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {modules.map((mod, index) => {
            const Icon = mod.icon;
            return (
              <Link key={index} href={mod.href} className="block group">
                <Card className="h-full border border-slate-100 shadow-sm hover:shadow-md hover:border-sd-primary/30 transition-all cursor-pointer">
                  <CardHeader className="pb-3 flex flex-row items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${mod.bgClass} group-hover:scale-105 transition-transform shrink-0`}>
                      <Icon className={`w-6 h-6 ${mod.colorClass}`} />
                    </div>
                    <h3 className="font-semibold text-slate-900 text-lg group-hover:text-sd-primary transition-colors">{mod.title}</h3>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-500 text-sm leading-relaxed mb-3">{mod.description}</p>
                    <span className={`text-sm font-medium ${mod.colorClass} group-hover:underline`}>
                      {mod.cta} →
                    </span>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </PageContainer>
    </AppLayout>
  );
}
