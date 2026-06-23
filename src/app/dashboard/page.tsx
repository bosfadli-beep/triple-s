import AppSidebar from "@/components/layout/app-sidebar";

export default function DashboardPage() {
  return (
    <div className="flex">
      <AppSidebar />

      <main className="flex-1 p-8 bg-slate-100 min-h-screen">
        <h1 className="text-3xl font-bold mb-6">
          Dashboard
        </h1>
 <UserCard />
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-white rounded-xl p-6 shadow">
            <h2>Total Students</h2>
            <p className="text-3xl font-bold">0</p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow">
            <h2>Total Teachers</h2>
            <p className="text-3xl font-bold">0</p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow">
            <h2>Active Classes</h2>
            <p className="text-3xl font-bold">0</p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow">
            <h2>Pending Payments</h2>
            <p className="text-3xl font-bold">0</p>
          </div>
        </div>
      </main>
    </div>
  );
}
import UserCard from "@/components/dashboard/user-card";