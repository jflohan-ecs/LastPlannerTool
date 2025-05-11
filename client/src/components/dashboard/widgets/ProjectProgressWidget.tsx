import React from 'react';
import { createCustomWidget } from '@/lib/createCustomWidget';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { TrendingUp, TrendingDown, RefreshCw, AlertCircle, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';

// Define the data type for this widget
interface ProjectProgressData {
  projectId: number;
  projectName: string;
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  blockedTasks: number;
  progress: number;
  trend: number;
  lastUpdated: string;
  onTrack: boolean;
  milestonesCount: number;
  milestonesCompleted: number;
  constraintsCount: number;
  openConstraints: number;
  ppcScore: number;
}

// Create a mock implementation of the data transformation function
const transformProjectProgressData = (data: any): ProjectProgressData => {
  if (!data) return {
    projectId: 0,
    projectName: '',
    totalTasks: 0,
    completedTasks: 0,
    inProgressTasks: 0,
    blockedTasks: 0,
    progress: 0,
    trend: 0,
    lastUpdated: new Date().toISOString(),
    onTrack: true,
    milestonesCount: 0,
    milestonesCompleted: 0,
    constraintsCount: 0,
    openConstraints: 0,
    ppcScore: 0
  };
  
  // Calculate progress
  const progress = data.totalTasks > 0 
    ? Math.round((data.completedTasks / data.totalTasks) * 100) 
    : 0;
  
  // Calculate milestones progress
  const milestonesProgress = data.milestonesCount > 0 
    ? Math.round((data.milestonesCompleted / data.milestonesCount) * 100) 
    : 0;
  
  return {
    ...data,
    progress,
    milestonesProgress
  };
};

// Create an empty state component
const EmptyStateComponent = ({ refresh }: { refresh: () => void }) => (
  <div className="text-center py-6">
    <AlertCircle className="h-10 w-10 text-gray-300 mx-auto mb-3" />
    <h3 className="font-medium text-gray-700 mb-1">No Project Data Available</h3>
    <p className="text-sm text-gray-500 mb-4">
      Select a project to view progress metrics, or refresh to try again.
    </p>
    <Button variant="outline" size="sm" onClick={refresh} className="mx-auto">
      <RefreshCw className="h-4 w-4 mr-2" />
      Refresh Data
    </Button>
  </div>
);

// Create the main content component
const ProjectProgressContent = ({ 
  data, 
  isLoading
}: { 
  data: ProjectProgressData; 
  isLoading: boolean;
}) => {
  return (
    <div className="space-y-4">
      {data.projectName && (
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-medium">{data.projectName}</h3>
            <p className="text-sm text-gray-500">
              Last updated: {format(new Date(data.lastUpdated), 'dd/MM/yy HH:mm')}
            </p>
          </div>
          <Badge 
            variant={data.onTrack ? "success" : "destructive"}
            className={data.onTrack ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}
          >
            {data.onTrack ? "On Track" : "At Risk"}
          </Badge>
        </div>
      )}
      
      <div>
        <div className="flex items-center justify-between mb-1">
          <span className="text-sm font-medium">Overall Progress</span>
          <span className="text-sm font-medium">{data.progress}%</span>
        </div>
        <Progress value={data.progress} className="h-2" />
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        <Card>
          <CardContent className="p-3">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs text-gray-500">Tasks Completed</p>
                <p className="text-lg font-semibold">{data.completedTasks} / {data.totalTasks}</p>
              </div>
              <Badge className="bg-blue-100 text-blue-800">
                {Math.round((data.completedTasks / Math.max(data.totalTasks, 1)) * 100)}%
              </Badge>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-3">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs text-gray-500">Milestones</p>
                <p className="text-lg font-semibold">{data.milestonesCompleted} / {data.milestonesCount}</p>
              </div>
              <Badge className="bg-purple-100 text-purple-800">
                {Math.round((data.milestonesCompleted / Math.max(data.milestonesCount, 1)) * 100)}%
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid grid-cols-3 gap-2">
        <div className="bg-gray-50 p-2 rounded-md">
          <p className="text-xs text-gray-500">In Progress</p>
          <p className="font-semibold">{data.inProgressTasks}</p>
        </div>
        <div className="bg-gray-50 p-2 rounded-md">
          <p className="text-xs text-gray-500">Blocked</p>
          <p className="font-semibold">{data.blockedTasks}</p>
        </div>
        <div className="bg-gray-50 p-2 rounded-md">
          <p className="text-xs text-gray-500">PPC Score</p>
          <p className="font-semibold">{data.ppcScore || 0}%</p>
        </div>
      </div>
      
      <Separator />
      
      <div className="flex justify-between items-center">
        <p className="text-xs text-gray-500">
          Open Constraints: <span className="font-medium">{data.openConstraints}</span>
        </p>
        <div className="flex items-center">
          <p className="text-xs text-gray-500 mr-1">Trend:</p>
          {data.trend > 0 ? (
            <TrendingUp className="h-4 w-4 text-green-500" />
          ) : data.trend < 0 ? (
            <TrendingDown className="h-4 w-4 text-red-500" />
          ) : (
            <span className="text-xs">—</span>
          )}
        </div>
      </div>
    </div>
  );
};

// Footer with additional actions
const WidgetFooter = ({ data, refresh }: { data: ProjectProgressData; refresh: () => void }) => (
  <div className="flex justify-between items-center pt-2">
    <div className="flex items-center">
      <CheckCircle2 className="h-4 w-4 text-green-500 mr-1" />
      <span className="text-xs text-gray-500">
        {data.completedTasks} of {data.totalTasks} tasks complete
      </span>
    </div>
    <Button variant="ghost" size="sm" onClick={refresh} className="h-7 px-2 text-xs">
      Refresh
    </Button>
  </div>
);

// Create and export the widget
const ProjectProgressWidget = createCustomWidget<ProjectProgressData>({
  widgetName: 'ProjectProgressWidget',
  defaultTitle: 'Project Progress',
  description: 'Track overall project completion and milestones',
  dataOptions: {
    url: '/api/projects/progress',
    queryKey: ['projectProgress'],
    refreshInterval: 30, // 30 seconds
    transformResponse: transformProjectProgressData,
    defaultData: {
      projectId: 1,
      projectName: 'Central Tower Project',
      totalTasks: 24,
      completedTasks: 16,
      inProgressTasks: 6,
      blockedTasks: 2,
      progress: 66,
      trend: 1,
      lastUpdated: new Date().toISOString(),
      onTrack: true,
      milestonesCount: 8,
      milestonesCompleted: 5,
      constraintsCount: 12,
      openConstraints: 4,
      ppcScore: 85
    }
  },
  renderContent: ({ data, isLoading }) => (
    <ProjectProgressContent data={data} isLoading={isLoading} />
  ),
  renderEmptyState: ({ refresh }) => <EmptyStateComponent refresh={refresh} />,
  renderFooter: ({ data, refresh }) => <WidgetFooter data={data} refresh={refresh} />
});

export default ProjectProgressWidget;