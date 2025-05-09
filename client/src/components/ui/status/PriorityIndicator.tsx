import React from 'react';
import { cn } from '@/lib/utils';

export type PriorityLevel = 'low' | 'medium' | 'high' | 'critical';

interface PriorityIndicatorProps {
  priority: PriorityLevel;
  showLabel?: boolean;
  className?: string;
}

export const priorityConfig: Record<PriorityLevel, { label: string, color: string, icon: string }> = {
  low: { 
    label: 'Low', 
    color: 'bg-blue-200', 
    icon: 'arrow_downward' 
  },
  medium: { 
    label: 'Medium', 
    color: 'bg-green-200', 
    icon: 'drag_handle' 
  },
  high: { 
    label: 'High', 
    color: 'bg-amber-200', 
    icon: 'arrow_upward' 
  },
  critical: { 
    label: 'Critical', 
    color: 'bg-red-200', 
    icon: 'priority_high' 
  }
};

export const PriorityIndicator: React.FC<PriorityIndicatorProps> = ({
  priority,
  showLabel = true,
  className
}) => {
  const config = priorityConfig[priority];
  
  return (
    <div className={cn('flex items-center space-x-1', className)}>
      <div className={cn(
        'w-3 h-3 rounded-full',
        config.color,
        'flex items-center justify-center'
      )}>
        {priority === 'critical' && (
          <span className="material-icons text-[10px] text-red-600">
            {config.icon}
          </span>
        )}
      </div>
      {showLabel && (
        <span className="text-xs font-medium">
          {config.label}
        </span>
      )}
    </div>
  );
};

export default PriorityIndicator;