import Link from "next/link";
import { Eye, Edit, MoreHorizontal, Trash2 } from "lucide-react";

interface ActionDropdownProps {
  viewHref?: string;
  editHref?: string;
  onDelete?: () => void;
  entityName?: string;
}

export function ActionDropdown({ viewHref, editHref, onDelete, entityName = "item" }: ActionDropdownProps) {
  return (
    <>
      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        {viewHref && (
          <Link
            href={viewHref}
            className="p-1.5 text-slate-400 hover:text-sd-primary hover:bg-sd-primary/10 rounded-md transition-colors"
            title={`View ${entityName}`}
          >
            <Eye className="w-4 h-4" />
          </Link>
        )}
        {editHref && (
          <Link
            href={editHref}
            className="p-1.5 text-slate-400 hover:text-sd-accent hover:bg-sd-accent/10 rounded-md transition-colors"
            title={`Edit ${entityName}`}
          >
            <Edit className="w-4 h-4" />
          </Link>
        )}
        {onDelete && (
          <button
            onClick={onDelete}
            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
            title={`Delete ${entityName}`}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
      <div className="block group-hover:hidden">
        <MoreHorizontal className="w-5 h-5 text-slate-300 ml-auto" />
      </div>
    </>
  );
}