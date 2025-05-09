import React from 'react';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { 
  StatusBadge, 
  PriorityIndicator, 
  ConstraintTypeIndicator 
} from '@/components/ui/status';
import type { Constraint } from '@shared/schema';
import { format } from 'date-fns';

interface ConstraintCardProps {
  constraint: Constraint;
  onClick?: () => void;
  className?: string;
}

const ConstraintCard: React.FC<ConstraintCardProps> = ({ 
  constraint, 
  onClick,
  className 
}) => {
  return (
    <Card 
      className={`cursor-pointer transition-all hover:shadow-md ${className || ''}`}
      onClick={onClick}
    >
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div className="flex items-start gap-2">
            <ConstraintTypeIndicator type={constraint.type} size="sm" showIcon />
            <h3 className="font-medium text-sm">{constraint.title}</h3>
          </div>
          <StatusBadge status={constraint.status} size="sm" />
        </div>
      </CardHeader>
      <CardContent className="pb-2">
        {constraint.description && (
          <p className="text-gray-500 text-xs line-clamp-2 mb-2">
            {constraint.description}
          </p>
        )}
        
        <div className="flex items-center justify-between">
          <PriorityIndicator priority={constraint.priority} />
          <div className="text-xs text-gray-500">
            {constraint.dueDate && (
              <div className="flex items-center">
                <span className="material-icons text-[14px] mr-1">event</span>
                <span>Due {format(new Date(constraint.dueDate), 'MMM d')}</span>
              </div>
            )}
          </div>
        </div>
      </CardContent>
      <CardFooter className="pt-0">
        <div className="w-full flex justify-between items-center text-xs text-gray-500">
          <div className="flex items-center">
            <span className="material-icons text-[14px] mr-1">person</span>
            <span>Owner: {constraint.responsibleParty}</span>
          </div>
        </div>
      </CardFooter>
    </Card>
  );
};

export default ConstraintCard;