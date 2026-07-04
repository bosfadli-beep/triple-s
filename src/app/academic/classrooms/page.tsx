"use client";

import Link from "next/link";
import AppLayout from "@/components/layout/app-layout";
import ClassroomsTable from "@/components/academic/classrooms-table";
import { Plus, GraduationCap, Users, DoorOpen, UserX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { StatisticCard } from "@/components/shared/statistic-card";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-client";

export default function ClassroomsPage() {
  const [stats, setStats] = useState({ total: 0, availableSeats: 0, fullClasses: 0, inactive: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data: classrooms } = await supabase.from("classrooms").select('id, capacity, is_active');
        const { data: students } = await supabase.from("students").select('current_classroom_id').eq('status', 'Active').not('current_classroom_id', 'is', null);

        let total = 0;
        let availableSeats = 0;
        let fullClasses = 0;
        let inactive = 0;

        if (classrooms) {
          total = classrooms.length;

          const studentCountsByClass = (students || []).reduce((acc: Record<string, number>, student) => {
             if (student.current_classroom_id) {
               acc[student.current_classroom_id] = (acc[student.current_classroom_id] || 0) + 1;
             }
             return acc;
          }, {});

          classrooms.forEach(c => {
             if (c.is_active !== true) {
               inactive++;
             } else {
               const enrolled = studentCountsByClass[c.id] || 0;
               const seatsLeft = c.capacity - enrolled;
               if (seatsLeft > 0) availableSeats += seatsLeft;
               else fullClasses++;
             }
          });
        }

        setStats({ total, availableSeats, fullClasses, inactive });
      } catch (err) {
        console.error("Error loading stats", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <AppLayout>
      <PageContainer>
        <PageHeader
          title="Classrooms"
          description="Manage classes, homeroom teachers, and capacities."
          breadcrumbs={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Academic" },
            { label: "Classrooms" },
          ]}
          actions={
            <Link href="/academic/classrooms/new">
              <Button className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm h-9">
                <Plus className="w-4 h-4 mr-2" />
                Add Classroom
              </Button>
            </Link>
          }
        />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-2">
          <StatisticCard title="Total Classrooms" value={stats.total} icon={DoorOpen} loading={loading} />
          <StatisticCard title="Available Seats" value={stats.availableSeats} icon={Users} loading={loading} colorClass="text-emerald-600" bgClass="bg-emerald-50" />
          <StatisticCard title="Full Classes" value={stats.fullClasses} icon={GraduationCap} loading={loading} colorClass="text-purple-600" bgClass="bg-purple-50" />
          <StatisticCard title="Inactive" value={stats.inactive} icon={UserX} loading={loading} colorClass="text-slate-500" bgClass="bg-slate-100" />
        </div>

        <ClassroomsTable />
      </PageContainer>
    </AppLayout>
  );
}