"use client";

import { useEffect, useState } from "react";
import AppLayout from "@/components/layout/app-layout";
import { RoleGuard } from "@/components/auth/role-guard";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { FilterToolbar } from "@/components/shared/filter-toolbar";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import Link from "next/link";
import { supabase } from "@/lib/supabase-client";
import { AIPrompt } from "@/components/ai/types";
import { PromptCard } from "@/components/ai/prompt-card";
import { EmptyAIState } from "@/components/ai/empty-ai-state";

export default function AIPromptsPage() {
  const [prompts, setPrompts] = useState<AIPrompt[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const loadPrompts = async () => {
      setLoading(true);
      try {
        let query = supabase.from("ai_prompts").select("*");
        if (searchQuery) {
          query = query.ilike("name", `%${searchQuery}%`);
        }

        const { data, error } = await query;
        if (!error && data) {
          setPrompts(data as AIPrompt[]);
        } else {
          setPrompts([]);
        }
      } catch {
        setPrompts([]);
      } finally {
        setLoading(false);
      }
    };
    loadPrompts();
  }, [searchQuery]);

  return (
    <RoleGuard allowedRoles={["Admin", "Teacher", "Principal"]}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="AI Prompts"
            description="Manage and customize the prompt templates used by the AI Assistant."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "AI Center", href: "/ai" },
              { label: "Prompts" },
            ]}
            actions={
              <Link href="/ai/prompts/new">
                <Button className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Prompt
                </Button>
              </Link>
            }
          />

          <FilterToolbar
            searchPlaceholder="Search prompts..."
            searchValue={searchQuery}
            onSearchChange={setSearchQuery}
          />

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1,2,3].map(i => <div key={i} className="h-48 bg-slate-100 animate-pulse rounded-xl"></div>)}
            </div>
          ) : prompts.length === 0 ? (
            <div className="bg-white p-8 rounded-xl border border-slate-100">
               <EmptyAIState
                 title="No prompts configured"
                 description="Create templates with dynamic {{variables}} to standardize AI responses."
               />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {prompts.map(p => <PromptCard key={p.id} prompt={p} />)}
            </div>
          )}

        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}