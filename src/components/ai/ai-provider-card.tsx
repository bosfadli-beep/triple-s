"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Bot, Edit, MoreHorizontal, Settings2 } from "lucide-react";
import { AIProvider } from "./types";
import { StatusBadge } from "@/components/shared/status-badge";
import { ActionDropdown } from "@/components/shared/action-dropdown";

export function AIProviderCard({ provider }: { provider: AIProvider }) {
  const isDefault = provider.status === 'Active';

  return (
    <Card className={`border ${isDefault ? 'border-sd-primary/30 ring-1 ring-sd-primary/10 shadow-md' : 'border-slate-200 shadow-sm'} overflow-hidden bg-white group`}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${isDefault ? 'bg-sd-primary text-white' : 'bg-slate-100 text-slate-500'}`}>
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                {provider.name}
              </h3>
              <p className="text-xs text-slate-500 font-mono mt-0.5">{provider.code}</p>
            </div>
          </div>
          <div>
            <ActionDropdown
              editHref={`/ai/providers/${provider.id}/edit`}
              entityName="Provider"
            />
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-500">Model</span>
            <span className="font-semibold text-slate-900">{provider.model}</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-500">Temperature</span>
            <span className="font-mono text-slate-700">{provider.temperature}</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-500">Max Tokens</span>
            <span className="font-mono text-slate-700">{provider.max_tokens}</span>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
          <StatusBadge status={provider.status} />
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <Settings2 className="w-3.5 h-3.5" />
            <span>Configured</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}