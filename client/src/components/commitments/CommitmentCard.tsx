import React from 'react';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { StatusBadge, PriorityIndicator } from '@/components/ui/status';
import type { Commitment } from '@shared/schema';
import { format } from 'date-fns';

interface CommitmentCardProps {
  commitment: Commitment;
  onClick?: () => void;
  className?: string;
}

const CommitmentCard: React.FC<CommitmentCardProps> = ({ 
  commitment, 
  onClick,
  className 
}) => {
  // Determine status based on completion or promise date
  const getStatus = () => {
    if (commitment.isCompleted) return 'completed';
    
    const promiseDate = new Date(commitment.promiseDate);
    const today = new Date();
    
    if (promiseDate < today) return 'delayed';
    return 'in_progress';
  };
  
  return (
    <Card 
      className={`cursor-pointer transition-all hover:shadow-md ${className || ''}`}
      onClick={onClick}
    >
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div className="flex flex-col">
            <h3 className="font-medium text-sm">{commitment.description}</h3>
            <span className="text-xs text-gray-500">From: {commitment.promisedBy}</span>
          </div>
          <StatusBadge status={getStatus()} size="sm" />
        </div>
      </CardHeader>
      <CardContent className="pb-2">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center">
            <span className="material-icons text-[14px] mr-1">event</span>
            <span>Promise date: {format(new Date(commitment.promiseDate), 'MMM d, yyyy')}</span>
          </div>
          <PriorityIndicator 
            priority={commitment.priority || 'medium'} 
            showLabel={false}
          />
        </div>
      </CardContent>
      <CardFooter className="pt-0">
        <div className="w-full flex justify-between items-center text-xs text-gray-500">
          <div className="flex items-center">
            <span className="material-icons text-[14px] mr-1">assignment</span>
            <span>Task: {commitment.taskName}</span>
          </div>
          {commitment.isCompleted && commitment.completedDate && (
            <div className="flex items-center">
              <span className="material-icons text-[14px] mr-1 text-green-600">check_circle</span>
              <span>Completed: {format(new Date(commitment.completedDate), 'MMM d')}</span>
            </div>
          )}
        </div>
      </CardFooter>
    </Card>
  );
};

export default CommitmentCard;