export default function AppSidebar() {
  return (
    <aside className="w-64 bg-slate-900 text-white min-h-screen p-4">
      <h2 className="text-2xl font-bold mb-8">
        Triple S
      </h2>

      <nav className="space-y-3">
        <div>🏠 Dashboard</div>
        <Link href="/students">
  👨‍🎓 Students
</Link>
        <div>👩‍🏫 Teachers</div>
        <div>📚 Academic</div>
        <div>📅 Attendance</div>
        <div>📝 Assessment</div>
        <div>📄 Reports</div>
        <div>💰 Finance</div>
        <div>🧠 MyExam</div>
        <div>🎯 PPDB</div>
      </nav>
    </aside>
  );
}
import Link from "next/link";
