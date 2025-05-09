import React from 'react';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

interface ProgressIndicatorProps {
  percentage: number;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  labelClassName?: string;
}

export const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({
  percentage,
  showLabel = true,
  size = 'md',
  className,
  labelClassName
}) => {
  // Ensure percentage is a valid number between 0 and 100
  const validPercentage = Math.max(0, Math.min(100, percentage || 0));
  
  // Determine color based on completion percentage
  const getProgressColor = (value: number) => {
    if (value < 25) return 'bg-red-500';
    if (value < 50) return 'bg-amber-500';
    if (value < 75) return 'bg-blue-500';
    return 'bg-green-500';
  };
  
  const sizeClasses = {
    sm: 'h-1.5',
    md: 'h-2',
    lg: 'h-2.5'
  };

  return (
    <div className={cn('space-y-1', className)}>
      <Progress 
        value={validPercentage} 
        className={cn('w-full rounded-full', sizeClasses[size])}
        indicatorClassName={getProgressColor(validPercentage)}
      />
      {showLabel && (
        <div className={cn('text-xs text-gray-500 text-right', labelClassName)}>
          {validPercentage}%
        </div>
      )}
    </div>
  );
};

export default ProgressIndicator;