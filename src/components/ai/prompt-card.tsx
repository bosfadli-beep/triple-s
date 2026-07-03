"use client";

import { Card, CardContent } from "@/components/ui/card";
import { MessageSquare, LayoutTemplate, Tag } from "lucide-react";
import { AIPrompt } from "./types";
import { StatusBadge } from "@/components/shared/status-badge";
import { ActionDropdown } from "@/components/shared/action-dropdown";

export function PromptCard({ prompt }: { prompt: AIPrompt }) {
  return (
    <Card className="border border-slate-200 shadow-sm hover:shadow-md transition-all bg-white group h-full flex flex-col">
      <CardContent className="p-6 flex-1 flex flex-col">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2 mb-1">
             <div className="w-8 h-8 rounded-lg bg-sd-secondary/10 flex items-center justify-center text-sd-secondary shrink-0">
               <MessageSquare className="w-4 h-4" />
             </div>
             <div>
               <h3 className="text-base font-bold text-slate-900 leading-tight line-clamp-1" title={prompt.name}>
                 {prompt.name}
               </h3>
               <p className="text-xs text-slate-500 font-mono mt-0.5">{prompt.code}</p>
             </div>
          </div>
          <div className="shrink-0">
            <ActionDropdown
              editHref={`/ai/prompts/${prompt.id}/edit`}
              entityName="Prompt"
            />
          </div>
        </div>

        <div className="flex-1 mt-2 mb-4">
          <div className="text-xs text-slate-500 bg-slate-50 p-3 rounded-lg border border-slate-100 font-mono line-clamp-3 relative">
            <LayoutTemplate className="w-3 h-3 absolute top-2 right-2 text-slate-300" />
            {prompt.template}
          </div>
        </div>

        <div className="mt-auto space-y-3">
          {prompt.variables && prompt.variables.length > 0 && (
             <div className="flex flex-wrap gap-1.5">
               {prompt.variables.map((v, i) => (
                 <span key={i} className="px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase bg-slate-100 text-slate-500 border border-slate-200">
                   {v}
                 </span>
               ))}
             </div>
          )}

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
              <Tag className="w-3.5 h-3.5 text-slate-400" />
              {prompt.category}
            </div>
            <StatusBadge status={prompt.status} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}