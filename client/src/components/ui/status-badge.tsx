import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const getStatusDetails = (status: string): { label: string; variant: "default" | "secondary" | "destructive" | "outline" } => {
    switch (status.toLowerCase()) {
      case "planned":
        return { label: "Planned", variant: "outline" };
      case "ready":
        return { label: "Ready", variant: "secondary" };
      case "in_progress":
        return { label: "In Progress", variant: "default" };
      case "quality_check":
        return { label: "Quality Check", variant: "secondary" };
      case "completed":
        return { label: "Completed", variant: "default" };
      case "delayed":
        return { label: "Delayed", variant: "destructive" };
      default:
        return { label: status, variant: "outline" };
    }
  };

  const { label, variant } = getStatusDetails(status);

  return (
    <Badge variant={variant} className={cn("text-xs", className)}>
      {label}
    </Badge>
  );
}