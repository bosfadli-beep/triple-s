"use client";

import { useEffect, useState } from "react";
import AppLayout from "@/components/layout/app-layout";
import UserCard from "@/components/dashboard/user-card";
import { supabase } from "@/lib/supabase-client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Users,
  GraduationCap,
  BookOpen,
  Wallet,
  Calendar,
  Bell,
  Clock,
  ChevronRight,
  Layers,
  CheckCircle,
  Loader2,
  Activity,
  CreditCard,
  UserPlus
} from "lucide-react";
import { PageContainer } from "@/components/shared/page-container";

export default function DashboardPage() {
  const [stats, setStats] = useState({
    students: 0,
    teachers: 0,
    levels: 0,
    classrooms: 0,
    subjects: 0,
    attendance: 0,
    payments: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [
          { count: studentCount },
          { count: teacherCount },
          { count: levelCount },
          { count: classroomCount },
          { count: subjectCount }
        ] = await Promise.all([
          supabase.from("students").select('*', { count: 'exact', head: true }).eq('status', 'Active'),
          supabase.from("teachers").select('*', { count: 'exact', head: true }).eq('status', 'Active'),
          supabase.from("levels").select('*', { count: 'exact', head: true }).eq('status', 'Active'),
          supabase.from("classrooms").select('*', { count: 'exact', head: true }).eq('status', 'Active'),
          supabase.from("subjects").select('*', { count: 'exact', head: true }).eq('status', 'Active')
        ]);

        setStats({
          students: studentCount || 0,
          teachers: teacherCount || 0,
          levels: levelCount || 0,
          classrooms: classroomCount || 0,
          subjects: subjectCount || 0,
          attendance: 94, // Mocked percentage
          payments: 15,   // Mocked
        });
      } catch (err) {
        console.error("Error loading dashboard stats", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const kpis = [
    { title: "Active Students", value: stats.students, icon: GraduationCap, color: "text-blue-600", bg: "bg-blue-50" },
    { title: "Active Teachers", value: stats.teachers, icon: Users, color: "text-sd-secondary", bg: "bg-red-50" },
    { title: "Active Classes", value: stats.classrooms, icon: BookOpen, color: "text-emerald-600", bg: "bg-emerald-50" },
    { title: "Today's Attendance", value: `${stats.attendance}%`, icon: CheckCircle, color: "text-green-600", bg: "bg-green-50" },
  ];

  const quickActions = [
    { title: "Add New Student", icon: GraduationCap, href: "/students/new" },
    { title: "Record Attendance", icon: Clock, href: "#" },
    { title: "Create Invoice", icon: Wallet, href: "#" },
    { title: "Publish Announcement", icon: Bell, href: "#" },
  ];

  return (
    <AppLayout>
      <PageContainer>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Dashboard Overview</h1>
            <p className="text-sm text-slate-500 mt-1">Here is what is happening at SD Presiden today.</p>
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-2 bg-white border border-slate-200 text-sm font-medium rounded-lg text-slate-700 hover:bg-slate-50 transition-colors shadow-sm">
              Generate Report
            </button>
          </div>
        </div>

        <UserCard />

        {/* Section: Today's Summary */}
        <div>
          <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-sd-primary" /> Today&apos;s Summary
          </h2>
          {loading ? (
            <div className="flex justify-center p-12 bg-white rounded-xl border border-slate-100">
              <Loader2 className="w-8 h-8 animate-spin text-sd-primary" />
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              {kpis.map((kpi, index) => (
                <Card key={index} className="border-0 shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-6 flex flex-col justify-between h-full">
                    <div className="flex items-center justify-between mb-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${kpi.bg}`}>
                        <kpi.icon className={`w-6 h-6 ${kpi.color}`} />
                      </div>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-slate-500 mb-1">{kpi.title}</h3>
                      <p className="text-3xl font-bold text-slate-900 tracking-tight">{kpi.value}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content Area - Left 2 Columns */}
          <div className="lg:col-span-2 space-y-6">

            {/* Academic Calendar / Upcoming Events */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="border-b border-slate-100 pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-sd-primary" />
                    Academic Calendar & Events
                  </CardTitle>
                  <button className="text-sm text-sd-primary font-medium hover:underline flex items-center">
                    View full calendar <ChevronRight className="w-4 h-4 ml-1" />
                  </button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-slate-100">
                  {[
                    { title: "Mid-Term Examination Starts", date: "Today", time: "08:00 AM", type: "Academic", color: "bg-blue-100 text-blue-700" },
                    { title: "Parent-Teacher Meeting (Grade 5)", date: "Tomorrow", time: "09:00 AM", type: "Event", color: "bg-purple-100 text-purple-700" },
                    { title: "School Board Evaluation", date: "Oct 15", time: "10:00 AM", type: "Administrative", color: "bg-amber-100 text-amber-700" },
                  ].map((event, i) => (
                    <div key={i} className="p-4 hover:bg-slate-50 transition-colors flex items-start gap-4">
                      <div className="w-12 flex flex-col items-center justify-center bg-slate-100 rounded-lg p-2 shrink-0 border border-slate-200/60">
                        <span className="text-xs font-bold text-slate-500 uppercase">{event.date.substring(0,3)}</span>
                        <span className="text-xl font-black text-slate-900">{event.date === 'Today' ? new Date().getDate() : event.date === 'Tomorrow' ? new Date().getDate()+1 : '15'}</span>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-slate-900">{event.title}</h4>
                        <div className="flex items-center gap-3 mt-1.5 text-sm text-slate-500 font-medium">
                          <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {event.time}</span>
                          <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider ${event.color}`}>{event.type}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Activities */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="border-b border-slate-100 pb-4">
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <Activity className="w-5 h-5 text-sd-primary" />
                  Recent Activities
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-slate-100">
                  <div className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                        <UserPlus className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-900">New student enrolled: <span className="font-bold">Ahmad Fauzi</span></p>
                        <p className="text-xs text-slate-500 mt-0.5">Assigned to Class 1A</p>
                      </div>
                    </div>
                    <span className="text-xs text-slate-400 font-medium">10 mins ago</span>
                  </div>
                  <div className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                        <CreditCard className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-900">Payment received: <span className="font-bold">Rp 1,500,000</span></p>
                        <p className="text-xs text-slate-500 mt-0.5">Tuition fee for Budi Santoso</p>
                      </div>
                    </div>
                    <span className="text-xs text-slate-400 font-medium">1 hour ago</span>
                  </div>
                  <div className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center">
                        <Layers className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-900">Classroom updated: <span className="font-bold">Grade 3B</span></p>
                        <p className="text-xs text-slate-500 mt-0.5">Homeroom teacher changed to Siti Aminah</p>
                      </div>
                    </div>
                    <span className="text-xs text-slate-400 font-medium">3 hours ago</span>
                  </div>
                </div>
                <div className="p-3 border-t border-slate-100 text-center">
                  <button className="text-sm text-sd-primary font-medium hover:underline">View all activity</button>
                </div>
              </CardContent>
            </Card>

          </div>

          {/* Sidebar Area - Right Column */}
          <div className="space-y-6">

            {/* Quick Actions */}
            <Card className="border-0 shadow-sm bg-gradient-to-br from-slate-900 to-sd-primary overflow-hidden relative">
              <div className="absolute right-0 top-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/3"></div>
              <CardHeader className="pb-4 relative z-10">
                <CardTitle className="text-sm font-bold text-white/90 uppercase tracking-wider">
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-3 relative z-10">
                {quickActions.map((action, i) => (
                  <button key={i} className="flex flex-col items-center justify-center p-4 rounded-xl bg-white/10 border border-white/10 hover:bg-white/20 transition-all group backdrop-blur-sm">
                    <action.icon className="w-6 h-6 text-white/80 group-hover:text-white group-hover:scale-110 transition-all mb-3" />
                    <span className="text-[11px] font-semibold text-white/90 text-center leading-tight">{action.title}</span>
                  </button>
                ))}
              </CardContent>
            </Card>

            {/* Pending Tasks & Payments */}
            <Card className="border-0 shadow-sm border-t-4 border-t-sd-accent">
              <CardHeader className="pb-4 border-b border-slate-100">
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-sd-accent" />
                  Pending Tasks
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-slate-100">
                  <div className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-semibold text-slate-900">Review Admissions</h4>
                      <p className="text-xs text-slate-500 mt-0.5">12 applications waiting</p>
                    </div>
                    <span className="bg-red-100 text-red-700 text-xs font-bold px-2 py-1 rounded">12</span>
                  </div>
                  <div className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-semibold text-slate-900">Pending Payments</h4>
                      <p className="text-xs text-slate-500 mt-0.5">Tuition fees overdue</p>
                    </div>
                    <span className="bg-amber-100 text-amber-700 text-xs font-bold px-2 py-1 rounded">{stats.payments}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Announcements */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-4 border-b border-slate-100">
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <Bell className="w-5 h-5 text-sd-secondary" />
                  Announcements
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-4">
                <div className="space-y-2 group cursor-pointer">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-red-100 text-red-700 px-2 py-0.5 rounded">Urgent</span>
                    <span className="text-xs text-slate-400">2h ago</span>
                  </div>
                  <h4 className="text-sm font-semibold text-slate-900 leading-snug group-hover:text-sd-primary transition-colors">System Maintenance Scheduled for this weekend</h4>
                  <p className="text-xs text-slate-500 line-clamp-2">The system will be down for 2 hours on Saturday at 02:00 AM for database upgrades.</p>
                </div>
                <div className="h-px bg-slate-100"></div>
                <div className="space-y-2 group cursor-pointer">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-100 text-blue-700 px-2 py-0.5 rounded">Info</span>
                    <span className="text-xs text-slate-400">1d ago</span>
                  </div>
                  <h4 className="text-sm font-semibold text-slate-900 leading-snug group-hover:text-sd-primary transition-colors">New Grading Policy Update for Semester 2</h4>
                  <p className="text-xs text-slate-500 line-clamp-2">Please review the attached document regarding the changes in the assessment criteria.</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </PageContainer>
    </AppLayout>
  );
}