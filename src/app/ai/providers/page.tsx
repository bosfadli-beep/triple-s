"use client";

import { useEffect, useState } from "react";
import AppLayout from "@/components/layout/app-layout";
import { RoleGuard } from "@/components/auth/role-guard";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { FilterToolbar } from "@/components/shared/filter-toolbar";
import { Button } from "@/components/ui/button";
import { Plus, Server } from "lucide-react";
import Link from "next/link";
import { supabase } from "@/lib/supabase-client";
import { AIProvider } from "@/components/ai/types";
import { AIProviderCard } from "@/components/ai/ai-provider-card";
import { EmptyAIState } from "@/components/ai/empty-ai-state";

export default function AIProvidersPage() {
  const [providers, setProviders] = useState<AIProvider[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const loadProviders = async () => {
      setLoading(true);
      try {
        let query = supabase.from("ai_providers").select("*");
        if (searchQuery) {
          query = query.ilike("name", `%${searchQuery}%`);
        }

        const { data, error } = await query;
        if (!error && data) {
          setProviders(data as AIProvider[]);
        } else {
          setProviders([]);
        }
      } catch {
        setProviders([]);
      } finally {
        setLoading(false);
      }
    };
    loadProviders();
  }, [searchQuery]);

  return (
    <RoleGuard allowedRoles={["Admin"]}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="AI Providers"
            description="Manage external AI services, API keys, and model parameters."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "AI Center", href: "/ai" },
              { label: "Providers" },
            ]}
            actions={
              <Link href="/ai/providers/new">
                <Button className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Provider
                </Button>
              </Link>
            }
          />

          <FilterToolbar
            searchPlaceholder="Search providers..."
            searchValue={searchQuery}
            onSearchChange={setSearchQuery}
          />

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1,2,3].map(i => <div key={i} className="h-48 bg-slate-100 animate-pulse rounded-xl"></div>)}
            </div>
          ) : providers.length === 0 ? (
            <div className="bg-white p-8 rounded-xl border border-slate-100">
               <EmptyAIState
                 title="No providers configured"
                 description="Add your first AI provider like OpenAI or Anthropic to power the AI Assistant."
               />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {providers.map(p => <AIProviderCard key={p.id} provider={p} />)}
            </div>
          )}

        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}