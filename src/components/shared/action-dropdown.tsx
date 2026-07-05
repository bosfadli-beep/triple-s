import Link from "next/link";
import { Eye, Edit, MoreHorizontal, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ActionDropdownProps {
  viewHref?: string;
  editHref?: string;
  onDelete?: () => void;
  entityName?: string;
  customActions?: {
    label: string;
    onClick?: () => void;
    href?: string;
    icon?: React.ReactNode;
  }[];
}

export function ActionDropdown({ viewHref, editHref, onDelete, entityName = "item", customActions = [] }: ActionDropdownProps) {
  if (customActions.length > 0) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {viewHref && (
            <DropdownMenuItem asChild>
              <Link href={viewHref} className="cursor-pointer">
                <Eye className="mr-2 h-4 w-4" />
                <span>View {entityName}</span>
              </Link>
            </DropdownMenuItem>
          )}
          {editHref && (
            <DropdownMenuItem asChild>
              <Link href={editHref} className="cursor-pointer">
                <Edit className="mr-2 h-4 w-4" />
                <span>Edit {entityName}</span>
              </Link>
            </DropdownMenuItem>
          )}
          {customActions.map((action, index) => (
            <DropdownMenuItem key={index} onSelect={_e => {
              if (action.href) {
                // Let the Link handle it
              } else if (action.onClick) {
                action.onClick();
              }
            }} asChild={!!action.href}>
              {action.href ? (
                 <Link href={action.href} className="cursor-pointer">
                    {action.icon && <span className="mr-2">{action.icon}</span>}
                    <span>{action.label}</span>
                 </Link>
              ) : (
                <div className="cursor-pointer">
                   {action.icon && <span className="mr-2">{action.icon}</span>}
                   <span>{action.label}</span>
                </div>
              )}
            </DropdownMenuItem>
          ))}
          {onDelete && (
            <DropdownMenuItem onClick={onDelete} className="text-red-600 focus:text-red-600 cursor-pointer">
              <Trash2 className="mr-2 h-4 w-4" />
              <span>Delete {entityName}</span>
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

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
