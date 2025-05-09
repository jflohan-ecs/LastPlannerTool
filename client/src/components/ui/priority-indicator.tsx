import React from "react";
import { cn } from "@/lib/utils";

interface PriorityIndicatorProps {
  priority: number;
  className?: string;
}

export function PriorityIndicator({ priority, className }: PriorityIndicatorProps) {
  // Normalize priority level for display (0-4: low, 5-7: medium, 8-10: high)
  // This is a simple example - you can adjust the thresholds as needed
  let level = "low";
  let colorClass = "bg-green-500";
  
  if (priority >= 8) {
    level = "high";
    colorClass = "bg-red-500";
  } else if (priority >= 5) {
    level = "medium";
    colorClass = "bg-amber-500";
  }

  return (
    <div className={cn("flex items-center", className)}>
      <div className={cn("w-2 h-2 rounded-full mr-1", colorClass)} />
      <span className="text-xs capitalize">{level}</span>
    </div>
  );
}