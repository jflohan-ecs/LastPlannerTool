import React from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  // Set color based on status
  let variant: "default" | "secondary" | "destructive" | "outline" = "outline";
  let bgColorClass = "";
  let statusDisplay = status.replace("_", " ");
  
  switch (status) {
    case "planned":
      bgColorClass = "bg-slate-100 text-slate-800 hover:bg-slate-200 hover:text-slate-900";
      break;
    case "ready":
      bgColorClass = "bg-blue-100 text-blue-800 hover:bg-blue-200 hover:text-blue-900";
      break;
    case "in_progress":
      bgColorClass = "bg-amber-100 text-amber-800 hover:bg-amber-200 hover:text-amber-900";
      break;
    case "quality_check":
      bgColorClass = "bg-purple-100 text-purple-800 hover:bg-purple-200 hover:text-purple-900";
      break;
    case "completed":
      bgColorClass = "bg-green-100 text-green-800 hover:bg-green-200 hover:text-green-900";
      break;
    case "delayed":
      bgColorClass = "bg-red-100 text-red-800 hover:bg-red-200 hover:text-red-900";
      break;
    default:
      bgColorClass = "bg-gray-100 text-gray-800 hover:bg-gray-200 hover:text-gray-900";
  }

  return (
    <Badge 
      variant="outline" 
      className={cn(
        "font-medium text-xs border-0",
        bgColorClass,
        className
      )}
    >
      {statusDisplay.charAt(0).toUpperCase() + statusDisplay.slice(1)}
    </Badge>
  );
}