"use client";
import { ShieldAlert, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export default function ForbiddenPage() {
  const router = useRouter();
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-6 text-center">
      <ShieldAlert className="w-16 h-16 text-red-500 mb-6" />
      <h1 className="text-3xl font-bold text-slate-900 mb-2">403 Forbidden</h1>
      <p className="text-slate-500 max-w-md mb-8">You do not have permission to access this resource. Please contact your administrator if you believe this is a mistake.</p>
      <Button onClick={() => router.push("/dashboard")} className="bg-sd-primary text-white">
        <ChevronLeft className="w-4 h-4 mr-2" />
        Return to Dashboard
      </Button>
    </div>
  );
}
