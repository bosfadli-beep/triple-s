import Link from "next/link";
import AppLayout from "@/components/layout/app-layout";
import StudentsTable from "@/components/students/students-table";

export default function StudentsPage() {
  return (
    <AppLayout>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">
          Students
        </h1>

        <div className="flex gap-2">
          <Link
            href="/students/new"
            className="bg-black text-white px-4 py-2 rounded-lg"
          >
            Add Student
          </Link>

          <Link
            href="/students/import"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg"
          >
            Import Excel
          </Link>

          <button
            className="bg-green-600 text-white px-4 py-2 rounded-lg"
          >
            Export Excel
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow p-4 mb-4">
        <div className="grid grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="Search student..."
            className="border rounded-lg px-3 py-2"
          />

          <select className="border rounded-lg px-3 py-2">
            <option>All Classrooms</option>
          </select>

          <select className="border rounded-lg px-3 py-2">
            <option>All Status</option>
          </select>
        </div>
      </div>

      <StudentsTable />
    </AppLayout>
  );
}