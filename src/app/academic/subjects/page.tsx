import Link from "next/link";
import AppLayout from "@/components/layout/app-layout";
import SubjectsTable from "@/components/academic/subjects-table";
import { Plus, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SubjectsPage() {
  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-sd-primary" />
              Subjects
            </h1>
            <p className="text-sm text-slate-500 mt-1">Manage academic subjects and courses.</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link href="/academic/subjects/new">
              <Button className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm h-9">
                <Plus className="w-4 h-4 mr-2" />
                Add Subject
              </Button>
            </Link>
          </div>
        </div>

        {/* Data Table */}
        <SubjectsTable />
      </div>
    </AppLayout>
  );
}