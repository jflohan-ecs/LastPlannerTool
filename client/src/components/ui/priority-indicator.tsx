import { cn } from "@/lib/utils";

interface PriorityIndicatorProps {
  priority: number;
  className?: string;
  maxPriority?: number;
}

export function PriorityIndicator({ 
  priority, 
  className,
  maxPriority = 10 
}: PriorityIndicatorProps) {
  // Normalize priority to a 0-1 scale (0 = highest priority, 1 = lowest)
  const normalizedPriority = Math.min(priority, maxPriority) / maxPriority;
  
  // Color gradient from green (high priority) to yellow to red (low priority)
  const getColorClass = () => {
    if (normalizedPriority <= 0.25) return "bg-emerald-500"; // High priority
    if (normalizedPriority <= 0.5) return "bg-green-500";    // Medium-high priority
    if (normalizedPriority <= 0.75) return "bg-amber-500";   // Medium-low priority
    return "bg-red-500";                                    // Low priority
  };

  return (
    <div className={cn("flex items-center", className)}>
      <div className="flex items-center space-x-1 mr-1.5">
        <div className={cn("h-2.5 w-2.5 rounded-full", getColorClass())}></div>
      </div>
      <div className="text-xs font-medium">
        Priority: {priority + 1}
      </div>
    </div>
  );
}