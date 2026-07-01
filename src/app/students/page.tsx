import Link from "next/link";
import AppLayout from "@/components/layout/app-layout";
import StudentsTable from "@/components/students/students-table";
import { Plus, Upload, Download, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function StudentsPage() {
  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <Users className="w-6 h-6 text-sd-primary" />
              Students Directory
            </h1>
            <p className="text-sm text-slate-500 mt-1">Manage student records, enrollments, and academic statuses.</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link href="/students/import">
              <Button variant="outline" className="bg-white hover:bg-slate-50 border-slate-200 text-slate-700 h-9">
                <Upload className="w-4 h-4 mr-2" />
                Import
              </Button>
            </Link>

            <Button variant="outline" className="bg-white hover:bg-slate-50 border-slate-200 text-slate-700 h-9">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>

            <Link href="/students/new">
              <Button className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm h-9">
                <Plus className="w-4 h-4 mr-2" />
                Add Student
              </Button>
            </Link>
          </div>
        </div>

        {/* Data Table */}
        <StudentsTable />
      </div>
    </AppLayout>
  );
}