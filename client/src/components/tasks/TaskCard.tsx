import React from 'react';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { StatusBadge, ProgressIndicator } from '@/components/ui/status';
import type { Task } from '@shared/schema';
import { format } from 'date-fns';

interface TaskCardProps {
  task: Task;
  onClick?: () => void;
  className?: string;
}

const TaskCard: React.FC<TaskCardProps> = ({ 
  task, 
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
          <h3 className="font-medium text-sm">{task.name}</h3>
          <StatusBadge status={task.status} size="sm" />
        </div>
      </CardHeader>
      <CardContent className="pb-2">
        {task.description && (
          <p className="text-gray-500 text-xs line-clamp-2 mb-2">
            {task.description}
          </p>
        )}
        
        <div className="space-y-2">
          <ProgressIndicator 
            percentage={task.readinessPercentage} 
            size="sm" 
          />
        </div>
      </CardContent>
      <CardFooter className="pt-0">
        <div className="w-full flex justify-between items-center text-xs text-gray-500">
          <div className="flex items-center">
            <span className="material-icons text-[14px] mr-1">schedule</span>
            <span>{task.duration} days</span>
          </div>
          <div>
            {task.plannedStart && (
              <span>{format(new Date(task.plannedStart), 'MMM d')}</span>
            )}
          </div>
        </div>
      </CardFooter>
    </Card>
  );
};

export default TaskCard;