"use client";

import AppLayout from "@/components/layout/app-layout";
import { PageContainer } from "@/components/shared/page-container";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Users,
  UserMinus,
  FileEdit,
  AlertTriangle,
  Calendar,
  CheckCircle,
  ClipboardList,
  MessageSquare
} from "lucide-react";

export default function HomeroomDashboard() {
  const quickActions = [
    { title: "Record Daily Attendance", icon: CheckCircle, href: "/academic/attendance" },
    { title: "Input Scores", icon: FileEdit, href: "/academic/scores" },
    { title: "Generate Report Cards", icon: ClipboardList, href: "/academic/gradebook" },
    { title: "Message Parents", icon: MessageSquare, href: "#" },
  ];

  return (
    <AppLayout>
      <PageContainer>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-2">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Homeroom Dashboard</h1>
            <p className="text-sm text-slate-500 mt-1">Class 5A Overview • Academic Year 2023/2024</p>
          </div>
        </div>

        {/* Top KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card className="border-0 shadow-sm border-l-4 border-l-blue-500">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-slate-500">Total Students</p>
                  <h3 className="text-3xl font-bold text-slate-900 mt-1">32</h3>
                </div>
                <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                  <Users className="w-5 h-5" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm border-l-4 border-l-emerald-500">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-slate-500">Present Today</p>
                  <h3 className="text-3xl font-bold text-slate-900 mt-1">30</h3>
                </div>
                <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
                  <CheckCircle className="w-5 h-5" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm border-l-4 border-l-red-500">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-slate-500">Absent Today</p>
                  <h3 className="text-3xl font-bold text-red-600 mt-1">2</h3>
                </div>
                <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center text-red-600">
                  <UserMinus className="w-5 h-5" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm border-l-4 border-l-amber-500">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-slate-500">At Risk</p>
                  <h3 className="text-3xl font-bold text-amber-600 mt-1">3</h3>
                </div>
                <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center text-amber-600">
                  <AlertTriangle className="w-5 h-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Main Column */}
          <div className="lg:col-span-2 space-y-6">

            {/* Quick Actions */}
            <Card className="border-0 shadow-sm bg-gradient-to-br from-sd-primary to-[#1a4b9c]">
              <CardContent className="p-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                {quickActions.map((action, i) => (
                  <button key={i} className="flex flex-col items-center justify-center p-4 rounded-xl bg-white/10 border border-white/10 hover:bg-white/20 transition-all group backdrop-blur-sm">
                    <action.icon className="w-6 h-6 text-white/80 group-hover:text-white group-hover:scale-110 transition-all mb-3" />
                    <span className="text-xs font-semibold text-white/90 text-center leading-tight">{action.title}</span>
                  </button>
                ))}
              </CardContent>
            </Card>

            {/* Students Needing Attention */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="border-b border-slate-100 pb-4">
                <CardTitle className="text-lg font-semibold flex items-center gap-2 text-slate-900">
                  <AlertTriangle className="w-5 h-5 text-amber-500" />
                  Students Needing Attention
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-slate-100">
                  <div className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-red-100 text-red-700 flex items-center justify-center font-bold text-sm">
                        BS
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">Budi Santoso</p>
                        <p className="text-xs text-red-600 font-medium mt-0.5">Absent for 3 consecutive days</p>
                      </div>
                    </div>
                    <button className="text-sm text-sd-primary font-medium hover:underline">View Profile</button>
                  </div>
                  <div className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-sm">
                        AR
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">Ahmad Riyadi</p>
                        <p className="text-xs text-amber-600 font-medium mt-0.5">Failing grade in Mathematics (55.0)</p>
                      </div>
                    </div>
                    <button className="text-sm text-sd-primary font-medium hover:underline">View Profile</button>
                  </div>
                </div>
              </CardContent>
            </Card>

          </div>

          {/* Sidebar Area */}
          <div className="space-y-6">

            {/* Upcoming Assessments */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-4 border-b border-slate-100">
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-sd-primary" />
                  Upcoming Assessments
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-slate-100">
                  <div className="p-4 hover:bg-slate-50 transition-colors">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="text-sm font-semibold text-slate-900">Mathematics Mid-Term</h4>
                      <span className="text-xs font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded">Tomorrow</span>
                    </div>
                    <p className="text-xs text-slate-500">Chapters 1-4 • Max Score: 100</p>
                  </div>
                  <div className="p-4 hover:bg-slate-50 transition-colors">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="text-sm font-semibold text-slate-900">Science Quiz</h4>
                      <span className="text-xs font-medium text-slate-500">Next Monday</span>
                    </div>
                    <p className="text-xs text-slate-500">Biology section • Max Score: 50</p>
                  </div>
                </div>
                <div className="p-3 border-t border-slate-100 text-center">
                  <button className="text-sm text-sd-primary font-medium hover:underline">View Schedule</button>
                </div>
              </CardContent>
            </Card>
          </div>

        </div>
      </PageContainer>
    </AppLayout>
  );
}