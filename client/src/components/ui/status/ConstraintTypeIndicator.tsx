import React from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export type ConstraintType = 
  | 'labour'
  | 'material'
  | 'design'
  | 'permit'
  | 'predecessor'
  | 'access'
  | 'tools'
  | 'environment'
  | 'other';

interface ConstraintTypeIndicatorProps {
  type: ConstraintType;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  showIcon?: boolean;
}

export const constraintTypeConfig: Record<ConstraintType, { 
  label: string, 
  color: string,
  icon: string,
  gradient: string
}> = {
  labour: { 
    label: 'Labour', 
    color: 'bg-green-50 text-green-700 border-green-200',
    icon: 'people',
    gradient: 'from-green-500 to-green-700'
  },
  material: { 
    label: 'Material', 
    color: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: 'inventory_2',
    gradient: 'from-amber-500 to-amber-700'
  },
  design: { 
    label: 'Design', 
    color: 'bg-blue-50 text-blue-700 border-blue-200',
    icon: 'architecture',
    gradient: 'from-blue-500 to-blue-700'
  },
  permit: { 
    label: 'Permit', 
    color: 'bg-purple-50 text-purple-700 border-purple-200',
    icon: 'gavel',
    gradient: 'from-purple-500 to-purple-700'
  },
  predecessor: { 
    label: 'Predecessor', 
    color: 'bg-red-50 text-red-700 border-red-200',
    icon: 'north_east',
    gradient: 'from-red-500 to-red-700'
  },
  access: { 
    label: 'Access', 
    color: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    icon: 'lock',
    gradient: 'from-indigo-500 to-indigo-700'
  },
  tools: { 
    label: 'Tools', 
    color: 'bg-pink-50 text-pink-700 border-pink-200',
    icon: 'handyman',
    gradient: 'from-pink-500 to-pink-700'
  },
  environment: { 
    label: 'Environment', 
    color: 'bg-teal-50 text-teal-700 border-teal-200',
    icon: 'wb_sunny',
    gradient: 'from-teal-500 to-teal-700'
  },
  other: { 
    label: 'Other', 
    color: 'bg-gray-50 text-gray-700 border-gray-200',
    icon: 'help_outline',
    gradient: 'from-gray-500 to-gray-700'
  }
};

export const ConstraintTypeIndicator: React.FC<ConstraintTypeIndicatorProps> = ({
  type,
  size = 'md',
  className,
  showIcon = true
}) => {
  const config = constraintTypeConfig[type];
  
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
        'font-medium rounded-md',
        className
      )}
    >
      {showIcon && (
        <span className="material-icons text-sm mr-1">
          {config.icon}
        </span>
      )}
      {config.label}
    </Badge>
  );
};

export default ConstraintTypeIndicator;