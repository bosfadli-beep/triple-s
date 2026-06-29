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
  Loader2
} from "lucide-react";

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
          attendance: 94, // Mocked percentage, no table
          payments: 15,   // Mocked, no table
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
    { title: "Educational Levels", value: stats.levels, icon: Layers, color: "text-purple-600", bg: "bg-purple-50" },
    { title: "Active Subjects", value: stats.subjects, icon: BookOpen, color: "text-indigo-600", bg: "bg-indigo-50" },
    { title: "Today's Attendance", value: `${stats.attendance}%`, icon: CheckCircle, color: "text-green-600", bg: "bg-green-50" },
    { title: "Pending Payments", value: stats.payments, icon: Wallet, color: "text-sd-accent", bg: "bg-amber-50" },
  ];

  const quickActions = [
    { title: "Add New Student", icon: GraduationCap },
    { title: "Record Attendance", icon: Clock },
    { title: "Create Invoice", icon: Wallet },
    { title: "Publish Announcement", icon: Bell },
  ];

  return (
    <AppLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Dashboard Overview</h1>
          <p className="text-sm text-slate-500 mt-1">Here is what is happening at SD Presiden today.</p>
        </div>

        <UserCard />

        {/* KPI Grid */}
        {loading ? (
          <div className="flex justify-center p-12">
            <Loader2 className="w-8 h-8 animate-spin text-sd-primary" />
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content Area - Left 2 Columns */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-0 shadow-sm">
              <CardHeader className="border-b border-slate-100 pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-sd-primary" />
                    Upcoming Agenda
                  </CardTitle>
                  <button className="text-sm text-sd-primary font-medium hover:underline flex items-center">
                    View full calendar <ChevronRight className="w-4 h-4 ml-1" />
                  </button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-slate-100">
                  {[
                    { title: "Mid-Term Examination Starts", date: "Today", time: "08:00 AM", type: "Academic" },
                    { title: "Parent-Teacher Meeting (Grade 5)", date: "Tomorrow", time: "09:00 AM", type: "Event" },
                    { title: "School Board Evaluation", date: "Oct 15", time: "10:00 AM", type: "Administrative" },
                  ].map((event, i) => (
                    <div key={i} className="p-4 hover:bg-slate-50 transition-colors flex items-start gap-4">
                      <div className="w-12 flex flex-col items-center justify-center bg-slate-100 rounded-lg p-2 shrink-0">
                        <span className="text-xs font-semibold text-slate-500 uppercase">{event.date.substring(0,3)}</span>
                        <span className="text-lg font-bold text-slate-900">{event.date === 'Today' ? new Date().getDate() : new Date().getDate()+1}</span>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-slate-900">{event.title}</h4>
                        <div className="flex items-center gap-3 mt-1 text-sm text-slate-500">
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {event.time}</span>
                          <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                          <span>{event.type}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar Area - Right Column */}
          <div className="space-y-6">
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-sm font-semibold text-slate-500 uppercase tracking-wider">
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-3">
                {quickActions.map((action, i) => (
                  <button key={i} className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-100 hover:border-sd-primary/30 hover:bg-sd-primary/5 hover:text-sd-primary transition-all group">
                    <action.icon className="w-6 h-6 text-slate-400 group-hover:text-sd-primary mb-3" />
                    <span className="text-xs font-medium text-slate-600 text-center">{action.title}</span>
                  </button>
                ))}
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-4 border-b border-slate-100">
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <Bell className="w-5 h-5 text-sd-secondary" />
                  Recent Announcements
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium bg-red-100 text-red-700 px-2 py-0.5 rounded">Urgent</span>
                    <span className="text-xs text-slate-400">2h ago</span>
                  </div>
                  <h4 className="text-sm font-semibold text-slate-900 leading-snug">System Maintenance Scheduled for this weekend</h4>
                </div>
                <div className="h-px bg-slate-100"></div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium bg-blue-100 text-blue-700 px-2 py-0.5 rounded">Info</span>
                    <span className="text-xs text-slate-400">1d ago</span>
                  </div>
                  <h4 className="text-sm font-semibold text-slate-900 leading-snug">New Grading Policy Update for Semester 2</h4>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}