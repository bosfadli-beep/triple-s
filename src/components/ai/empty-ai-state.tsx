import { EmptyState as SharedEmptyState } from "@/components/shared/empty-state";
import { Cpu } from "lucide-react";
import { ReactNode } from "react";

export function EmptyAIState({ title, description, action }: { title: string, description: string, action?: ReactNode }) {
  return (
    <SharedEmptyState
      icon={Cpu}
      title={title}
      description={description}
      action={action}
      iconClassName="text-sd-primary"
    />
  );
}