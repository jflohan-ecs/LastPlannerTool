import React from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export type StatusType = 
  // Task statuses
  | 'planned'
  | 'ready'
  | 'in_progress'
  | 'quality_check'
  | 'completed'
  | 'delayed'
  // Constraint statuses
  | 'blocked'
  | 'resolved'
  // Readiness statuses
  | 'not_ready'
  | 'at_risk';

interface StatusBadgeProps {
  status: StatusType;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const statusConfig: Record<StatusType, { label: string, color: string }> = {
  // Task statuses
  planned: { label: 'Planned', color: 'bg-slate-200 text-slate-700' },
  ready: { label: 'Ready', color: 'bg-blue-100 text-blue-800' },
  in_progress: { label: 'In Progress', color: 'bg-indigo-100 text-indigo-800' },
  quality_check: { label: 'QC', color: 'bg-purple-100 text-purple-800' },
  completed: { label: 'Completed', color: 'bg-green-100 text-green-800' },
  delayed: { label: 'Delayed', color: 'bg-amber-100 text-amber-800' },
  
  // Constraint statuses
  blocked: { label: 'Blocked', color: 'bg-red-100 text-red-800' },
  resolved: { label: 'Resolved', color: 'bg-green-100 text-green-800' },
  
  // Readiness statuses
  not_ready: { label: 'Not Ready', color: 'bg-red-100 text-red-800' },
  at_risk: { label: 'At Risk', color: 'bg-amber-100 text-amber-800' }
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ 
  status, 
  size = 'md',
  className 
}) => {
  const config = statusConfig[status];
  
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-0.5 text-sm',
    lg: 'px-3 py-1 text-base'
  };
  
  return (
    <Badge
      variant="outline"
      className={cn(
        config.color,
        sizeClasses[size],
        'font-medium border-0',
        className
      )}
    >
      {config.label}
    </Badge>
  );
};

export default StatusBadge;