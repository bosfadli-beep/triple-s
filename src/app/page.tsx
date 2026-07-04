"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { supabase } from "@/lib/supabase-client";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Mail, Lock, ArrowRight, Loader as Loader2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleLogin = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setIsLoading(true);
    setErrorMsg("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setErrorMsg(error.message);
      setIsLoading(false);
      return;
    }

    // Wait for the session to be persisted to cookies before navigating,
    // otherwise the middleware redirect can race the cookie write.
    await supabase.auth.getSession();
    router.refresh();
    router.push("/dashboard");
  };

  return (
    <main className="min-h-screen flex bg-sd-background">
      {/* Left Column - Branding */}
      <div className="hidden lg:flex flex-1 bg-sd-primary flex-col justify-between p-12 text-white relative overflow-hidden">
        {/* Abstract Background Element */}
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-white/[0.02] rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-sd-secondary/[0.05] rounded-full blur-3xl translate-y-1/3 -translate-x-1/4"></div>

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-12 h-12 flex items-center justify-center relative">
              <Image src="/logo.png" alt="SD Presiden Logo" fill className="object-contain" sizes="48px" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Triple S</h1>
              <p className="text-sm font-medium text-white/70">SD Presiden</p>
            </div>
          </div>

          <div className="max-w-md mt-24">
            <h2 className="text-4xl font-bold mb-6 leading-tight">
              Smart School Management System
            </h2>
            <p className="text-lg text-white/70 leading-relaxed">
              A premium, comprehensive platform designed to streamline operations, enhance communication, and elevate the educational experience at SD Presiden.
            </p>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-4 text-sm font-medium text-white/50">
          <span>© {new Date().getFullYear()} SD Presiden</span>
          <span className="w-1 h-1 rounded-full bg-white/20"></span>
          <span>All rights reserved</span>
        </div>
      </div>

      {/* Right Column - Login Form */}
      <div className="flex-1 flex items-center justify-center p-8 relative">
        {/* Mobile Header (visible only on small screens) */}
        <div className="absolute top-8 left-8 flex items-center gap-3 lg:hidden">
            <div className="w-8 h-8 flex items-center justify-center relative">
              <Image src="/logo.png" alt="SD Presiden Logo" fill className="object-contain" sizes="32px" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-sd-primary">Triple S</h1>
            </div>
        </div>

        <div className="w-full max-w-[400px]">
          <div className="mb-8 text-center lg:text-left">
            <h2 className="text-3xl font-bold text-slate-900 mb-2">Welcome back</h2>
            <p className="text-slate-500">Sign in to your account to continue</p>
          </div>

          <Card className="border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] sm:border sm:border-slate-100 rounded-2xl overflow-hidden bg-white">
            <CardContent className="p-8">
              {errorMsg && (
                <div className="mb-6 p-3 rounded-lg bg-red-50 border border-red-100 text-sm text-red-600 font-medium">
                  {errorMsg}
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input
                      type="email"
                      placeholder="name@sdpresiden.sch.id"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-9 bg-slate-50 border-slate-200 focus-visible:ring-sd-primary h-11"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-slate-700">Password</label>
                    <a href="#" className="text-sm font-medium text-sd-primary hover:underline">Forgot password?</a>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-9 bg-slate-50 border-slate-200 focus-visible:ring-sd-primary h-11"
                      required
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full h-11 bg-sd-primary hover:bg-sd-primary/90 text-white rounded-lg shadow-sm font-medium group transition-all"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <>
                      Sign In
                      <ArrowRight className="w-4 h-4 ml-2 opacity-70 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          <p className="text-center text-sm text-slate-500 mt-8">
            Having trouble logging in? <a href="#" className="font-medium text-sd-primary hover:underline">Contact IT Support</a>
          </p>
        </div>
      </div>
    </main>
  );
}