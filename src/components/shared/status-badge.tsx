import React from "react";

interface StatusBadgeProps {
  status: string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  let colorClass = 'bg-slate-100 text-slate-700 border-slate-200';

  switch(status?.toLowerCase()) {
    case 'active':
      colorClass = 'bg-emerald-100 text-emerald-700 border-emerald-200';
      break;
    case 'inactive':
      colorClass = 'bg-slate-100 text-slate-700 border-slate-200';
      break;
    case 'on leave':
    case 'transferred':
    case 'pending':
      colorClass = 'bg-amber-100 text-amber-700 border-amber-200';
      break;
    case 'resigned':
    case 'failed':
    case 'error':
      colorClass = 'bg-red-100 text-red-700 border-red-200';
      break;
    case 'graduated':
    case 'completed':
      colorClass = 'bg-blue-100 text-blue-700 border-blue-200';
      break;
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${colorClass}`}>
      {status || "Unknown"}
    </span>
  );
}