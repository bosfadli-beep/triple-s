import Link from "next/link";
import AppLayout from "@/components/layout/app-layout";
import ClassroomsTable from "@/components/academic/classrooms-table";
import { Plus, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ClassroomsPage() {
  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <GraduationCap className="w-6 h-6 text-sd-primary" />
              Classrooms
            </h1>
            <p className="text-sm text-slate-500 mt-1">Manage classes, homeroom teachers, and capacities.</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link href="/academic/classrooms/new">
              <Button className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm h-9">
                <Plus className="w-4 h-4 mr-2" />
                Add Classroom
              </Button>
            </Link>
          </div>
        </div>

        {/* Data Table */}
        <ClassroomsTable />
      </div>
    </AppLayout>
  );
}