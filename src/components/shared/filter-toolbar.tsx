import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { ReactNode } from "react";

interface FilterToolbarProps {
  searchPlaceholder?: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  filters?: ReactNode;
  actions?: ReactNode;
}

export function FilterToolbar({
  searchPlaceholder = "Search...",
  searchValue,
  onSearchChange,
  filters,
  actions
}: FilterToolbarProps) {
  return (
    <Card className="border-0 shadow-sm mb-4">
      <CardContent className="p-4 flex flex-col md:flex-row gap-4 justify-between items-center">
        <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto flex-1">
          <div className="relative flex-1 max-w-md w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              type="text"
              placeholder={searchPlaceholder}
              className="pl-9 bg-slate-50 border-slate-200 focus-visible:ring-sd-primary h-10 w-full"
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
          {filters && (
            <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0 hide-scrollbar">
              {filters}
            </div>
          )}
        </div>
        {actions && (
          <div className="flex items-center gap-2 w-full md:w-auto shrink-0 justify-end">
            {actions}
          </div>
        )}
      </CardContent>
    </Card>
  );
}