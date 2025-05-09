import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ProgressIndicator } from '@/components/ui/status';
import type { Project } from '@shared/schema';

interface ProjectSummaryCardProps {
  project: Project;
  taskStats: {
    total: number;
    completed: number;
    inProgress: number;
    delayed: number;
    readyToStart: number;
  };
  constraintStats: {
    total: number;
    resolved: number;
    open: number;
    critical: number;
  };
  className?: string;
}

const ProjectSummaryCard: React.FC<ProjectSummaryCardProps> = ({ 
  project, 
  taskStats,
  constraintStats,
  className 
}) => {
  const completionPercentage = taskStats.total > 0 
    ? Math.round((taskStats.completed / taskStats.total) * 100) 
    : 0;
    
  const constraintResolutionPercentage = constraintStats.total > 0
    ? Math.round((constraintStats.resolved / constraintStats.total) * 100)
    : 100;

  return (
    <Card className={className}>
      <CardHeader className="pb-2">
        <CardTitle className="text-xl font-bold">
          {project.name}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Project Completion */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="font-medium">Project Completion</span>
              <span className="text-gray-500">{completionPercentage}%</span>
            </div>
            <ProgressIndicator 
              percentage={completionPercentage} 
              showLabel={false}
              size="md"
            />
          </div>
          
          {/* Constraint Resolution */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="font-medium">Constraint Resolution</span>
              <span className="text-gray-500">{constraintResolutionPercentage}%</span>
            </div>
            <ProgressIndicator 
              percentage={constraintResolutionPercentage} 
              showLabel={false}
              size="md"
            />
          </div>
          
          {/* Task Statistics */}
          <div className="grid grid-cols-2 gap-2 mt-4">
            <div className="p-2 bg-gray-50 rounded-md">
              <div className="text-xs text-gray-500">Total Tasks</div>
              <div className="text-lg font-semibold">{taskStats.total}</div>
            </div>
            <div className="p-2 bg-green-50 rounded-md">
              <div className="text-xs text-green-700">Completed</div>
              <div className="text-lg font-semibold text-green-700">{taskStats.completed}</div>
            </div>
            <div className="p-2 bg-blue-50 rounded-md">
              <div className="text-xs text-blue-700">Ready to Start</div>
              <div className="text-lg font-semibold text-blue-700">{taskStats.readyToStart}</div>
            </div>
            <div className="p-2 bg-amber-50 rounded-md">
              <div className="text-xs text-amber-700">Delayed</div>
              <div className="text-lg font-semibold text-amber-700">{taskStats.delayed}</div>
            </div>
          </div>
          
          {/* Constraint Statistics */}
          <div className="grid grid-cols-2 gap-2 mt-2">
            <div className="p-2 bg-red-50 rounded-md">
              <div className="text-xs text-red-700">Open Constraints</div>
              <div className="text-lg font-semibold text-red-700">{constraintStats.open}</div>
            </div>
            <div className="p-2 bg-purple-50 rounded-md">
              <div className="text-xs text-purple-700">Critical Constraints</div>
              <div className="text-lg font-semibold text-purple-700">{constraintStats.critical}</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProjectSummaryCard;