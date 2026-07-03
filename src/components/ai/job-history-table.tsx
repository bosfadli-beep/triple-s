"use client";

import { AIJob } from "./types";
import { Card } from "@/components/ui/card";
import { Loader2, CheckCircle2, XCircle, Clock, Cpu } from "lucide-react";
import { format } from "date-fns";

export function JobHistoryTable({ jobs, loading }: { jobs: AIJob[], loading: boolean }) {

  const getStatusDisplay = (status: string) => {
    switch(status) {
      case 'Completed': return <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-700"><CheckCircle2 className="w-3 h-3 mr-1"/> Completed</span>;
      case 'Processing': return <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-blue-100 text-blue-700"><Loader2 className="w-3 h-3 mr-1 animate-spin"/> Processing</span>;
      case 'Failed': return <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-red-100 text-red-700"><XCircle className="w-3 h-3 mr-1"/> Failed</span>;
      default: return <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700"><Clock className="w-3 h-3 mr-1"/> Pending</span>;
    }
  };

  return (
    <Card className="border-0 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-100 font-semibold sticky top-0">
            <tr>
              <th className="px-6 py-4">Job ID</th>
              <th className="px-6 py-4">Prompt</th>
              <th className="px-6 py-4">Provider</th>
              <th className="px-6 py-4">Started At</th>
              <th className="px-6 py-4 text-center">Tokens</th>
              <th className="px-6 py-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {loading ? (
               <tr>
                 <td colSpan={6} className="px-6 py-12 text-center">
                   <Loader2 className="w-8 h-8 animate-spin text-sd-primary mx-auto mb-2" />
                   <p className="text-slate-500">Loading jobs...</p>
                 </td>
               </tr>
            ) : jobs.length === 0 ? (
               <tr>
                 <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                   <Cpu className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                   <p className="font-medium text-slate-900">No AI jobs found</p>
                 </td>
               </tr>
            ) : (
              jobs.map(job => (
                <tr key={job.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 font-mono text-xs text-slate-500">{job.id.split('-')[0]}...</td>
                  <td className="px-6 py-4 font-medium text-slate-900">{job.ai_prompts?.name || "Unknown"}</td>
                  <td className="px-6 py-4 text-slate-600">{job.ai_providers?.name || "Unknown"}</td>
                  <td className="px-6 py-4 text-slate-600">{job.started_at ? format(new Date(job.started_at), 'MMM dd, HH:mm:ss') : '-'}</td>
                  <td className="px-6 py-4 text-center font-mono text-slate-600">{job.tokens_used > 0 ? job.tokens_used : '-'}</td>
                  <td className="px-6 py-4">{getStatusDisplay(job.status)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}