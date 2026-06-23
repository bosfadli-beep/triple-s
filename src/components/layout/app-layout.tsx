import AppSidebar from "./app-sidebar";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex">
      <AppSidebar />

      <main className="flex-1 p-8 bg-slate-100 min-h-screen">
        {children}
      </main>
    </div>
  );
}
