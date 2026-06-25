import AppLayout from "@/components/layout/app-layout";
import UserCard from "@/components/dashboard/user-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Users,
  GraduationCap,
  BookOpen,
  Wallet,
  ArrowUpRight,
  Calendar,
  Bell,
  Clock,
  ChevronRight
} from "lucide-react";

export default function DashboardPage() {
  const kpis = [
    { title: "Total Students", value: "1,248", change: "+12", icon: GraduationCap, color: "text-blue-600", bg: "bg-blue-50" },
    { title: "Total Teachers", value: "84", change: "+2", icon: Users, color: "text-sd-secondary", bg: "bg-red-50" },
    { title: "Active Classes", value: "42", change: "0", icon: BookOpen, color: "text-emerald-600", bg: "bg-emerald-50" },
    { title: "Pending Payments", value: "15", change: "-5", icon: Wallet, color: "text-sd-accent", bg: "bg-amber-50" },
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {kpis.map((kpi, index) => (
            <Card key={index} className="border-0 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${kpi.bg}`}>
                    <kpi.icon className={`w-6 h-6 ${kpi.color}`} />
                  </div>
                  <div className="flex items-center text-emerald-600 text-sm font-medium bg-emerald-50 px-2 py-1 rounded-md">
                    <ArrowUpRight className="w-3 h-3 mr-1" />
                    {kpi.change}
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