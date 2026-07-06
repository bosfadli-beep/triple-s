"use client";

import AppLayout from "@/components/layout/app-layout";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Sparkles, FileText, BookOpen, MessageSquare, Zap, Brain } from "lucide-react";
import { Button } from "@/components/ui/button";

const aiFeatures = [
  {
    icon: FileText,
    title: "Generate Report Cards",
    description: "Auto-generate narrative comments and academic summaries for student report cards.",
    colorClass: "text-blue-600",
    bgClass: "bg-blue-50",
    tag: "Academic",
  },
  {
    icon: BookOpen,
    title: "Question Generator",
    description: "Generate exam questions from syllabus material using AI-powered prompts.",
    colorClass: "text-violet-600",
    bgClass: "bg-violet-50",
    tag: "MyExam",
  },
  {
    icon: MessageSquare,
    title: "Letter Drafting",
    description: "Draft official school letters, certificates, and correspondence automatically.",
    colorClass: "text-emerald-600",
    bgClass: "bg-emerald-50",
    tag: "Administration",
  },
  {
    icon: Brain,
    title: "Student Performance Analysis",
    description: "Analyze student performance trends and generate actionable insights for teachers.",
    colorClass: "text-amber-600",
    bgClass: "bg-amber-50",
    tag: "Reports",
  },
  {
    icon: Zap,
    title: "Auto Scoring",
    description: "Automatically score objective exam answers and flag subjective responses for review.",
    colorClass: "text-red-600",
    bgClass: "bg-red-50",
    tag: "MyExam",
  },
  {
    icon: Sparkles,
    title: "Curriculum Assistant",
    description: "Get AI suggestions for lesson plans, learning objectives, and curriculum alignment.",
    colorClass: "text-sd-primary",
    bgClass: "bg-sd-primary/10",
    tag: "Academic",
  },
];

export default function AiCenterPage() {
  return (
    <AppLayout>
      <PageContainer>
        <PageHeader
          title="AI Center"
          description="AI-powered tools to enhance school operations, academics, and administration."
          breadcrumbs={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "AI Center" },
          ]}
        />

        <div className="bg-gradient-to-r from-sd-primary to-sd-navy-light rounded-2xl p-6 text-white mb-2">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center border border-white/20">
              <Sparkles className="w-5 h-5 text-sd-gold" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Triple S AI Assistant</h2>
              <p className="text-white/70 text-sm">Powered by advanced language models</p>
            </div>
          </div>
          <p className="text-white/80 text-sm max-w-2xl">
            Use AI to automate repetitive tasks, generate reports, create exam content, and gain insights from your school data.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {aiFeatures.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card key={index} className="border border-slate-100 shadow-sm hover:shadow-md transition-all group cursor-pointer">
                <CardHeader className="pb-3 flex flex-row items-start gap-4">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${feature.bgClass} group-hover:scale-105 transition-transform`}>
                    <Icon className={`w-5 h-5 ${feature.colorClass}`} />
                  </div>
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{feature.tag}</span>
                    <h3 className="font-semibold text-slate-900 text-sm leading-tight mt-0.5">{feature.title}</h3>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-slate-500 leading-relaxed mb-4">{feature.description}</p>
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full text-xs border-slate-200 hover:bg-sd-primary/5 hover:text-sd-primary hover:border-sd-primary/30 transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                    Launch Feature
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </PageContainer>
    </AppLayout>
  );
}
