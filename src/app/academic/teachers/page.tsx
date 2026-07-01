import Link from "next/link";
import AppLayout from "@/components/layout/app-layout";
import TeachersTable from "@/components/academic/teachers-table";
import { Plus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function TeachersPage() {
  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <Users className="w-6 h-6 text-sd-primary" />
              Teachers Directory
            </h1>
            <p className="text-sm text-slate-500 mt-1">Manage teaching staff and their details.</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link href="/academic/teachers/new">
              <Button className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm h-9">
                <Plus className="w-4 h-4 mr-2" />
                Add Teacher
              </Button>
            </Link>
          </div>
        </div>

        {/* Data Table */}
        <TeachersTable />
      </div>
    </AppLayout>
  );
}