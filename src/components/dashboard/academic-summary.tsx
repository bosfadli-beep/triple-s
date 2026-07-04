"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-client";
import { Card, CardContent } from "@/components/ui/card";
import { Users, GraduationCap, BookOpen, CircleCheck as CheckCircle, Loader as Loader2, Activity } from "lucide-react";

export default function AcademicSummary() {
  const [stats, setStats] = useState({
    students: 0,
    teachers: 0,
    classrooms: 0,
    attendance: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [
          { count: studentCount },
          { count: teacherCount },
          { count: classroomCount }
        ] = await Promise.all([
          supabase.from("students").select('*', { count: 'exact', head: true }).eq('status', 'Active'),
          supabase.from("teachers").select('*', { count: 'exact', head: true }).eq('is_active', true),
          supabase.from("classrooms").select('*', { count: 'exact', head: true }).eq('is_active', true),
        ]);

        setStats({
          students: studentCount || 0,
          teachers: teacherCount || 0,
          classrooms: classroomCount || 0,
          attendance: 94, // Mocked percentage
        });
      } catch (err) {
        console.error("Error loading academic summary stats", err);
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

  return (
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
  );
}
