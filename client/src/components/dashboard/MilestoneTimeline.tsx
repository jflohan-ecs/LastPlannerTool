import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { CalendarDays, AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { apiRequest } from '@/lib/queryClient';
import { isAfter, isBefore, addDays } from 'date-fns';
import { formatDateWithMonth } from '@/utils/dateFormatters';

interface MilestoneTimelineProps {
  projectId?: number;
}

const statusIcons = {
  planned: <CalendarDays className="h-4 w-4 mr-1" />,
  in_progress: <Clock className="h-4 w-4 mr-1" />,
  completed: <CheckCircle2 className="h-4 w-4 mr-1 text-green-500" />,
  delayed: <AlertTriangle className="h-4 w-4 mr-1 text-red-500" />,
  at_risk: <AlertTriangle className="h-4 w-4 mr-1 text-yellow-500" />
};

const statusClasses = {
  planned: "bg-gray-100 text-gray-800",
  in_progress: "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
  delayed: "bg-red-100 text-red-800",
  at_risk: "bg-yellow-100 text-yellow-800"
};

export const MilestoneTimeline: React.FC<MilestoneTimelineProps> = ({ projectId }) => {
  const [displayCount, setDisplayCount] = useState(3);
  const [_, setLocation] = useLocation();

  // Get project details if projectId is provided
  const { data: project } = useQuery({
    queryKey: ['/api/projects', projectId],
    queryFn: () => apiRequest('GET', `/api/projects/${projectId}`).then(res => res.json()),
    enabled: !!projectId
  });

  // If no projectId is specified, get all projects
  const { data: projects } = useQuery({
    queryKey: ['/api/projects'],
    queryFn: () => apiRequest('GET', '/api/projects').then(res => res.json()),
    enabled: !projectId
  });

  // Get milestones for the specific project or all projects
  const { data: milestones, isLoading, isError } = useQuery({
    queryKey: ['/api/projects', projectId, 'milestones'],
    queryFn: () => projectId 
      ? apiRequest('GET', `/api/projects/${projectId}/milestones`).then(res => res.json())
      : Promise.all((projects || []).slice(0, 3).map((project: any) => 
          apiRequest('GET', `/api/projects/${project.id}/milestones`)
            .then(res => res.json())
            .then(data => data.map((milestone: any) => ({
              ...milestone,
              projectName: project.name
            })))
        )).then(results => results.flat()),
    enabled: !!projectId || (!!projects && projects.length > 0)
  });

  // Sort milestones by date
  const sortedMilestones = React.useMemo(() => {
    if (!milestones) return [];
    
    return [...milestones].sort((a, b) => {
      const dateA = new Date(a.date);
      const dateB = new Date(b.date);
      return dateA.getTime() - dateB.getTime();
    });
  }, [milestones]);

  // Calculate milestone status based on date and current status
  const getMilestoneStatus = (milestone: any) => {
    const now = new Date();
    const milestoneDate = new Date(milestone.date);
    
    // If already marked completed or delayed, keep that status
    if (milestone.status === 'completed' || milestone.status === 'delayed') {
      return milestone.status;
    }
    
    // If the date has passed and it's not completed, mark as delayed
    if (isBefore(milestoneDate, now) && milestone.status !== 'completed') {
      return 'delayed';
    }
    
    // If approaching within 7 days and not in progress, mark as at risk
    if (isBefore(milestoneDate, addDays(now, 7)) && milestone.status !== 'in_progress') {
      return 'at_risk';
    }
    
    // Otherwise return the current status
    return milestone.status;
  };

  const handleViewAllClick = () => {
    if (projectId) {
      setLocation(`/projects/${projectId}/milestones`);
    } else {
      setLocation('/milestones');
    }
  };

  // Show more milestones in the list
  const handleShowMore = () => {
    setDisplayCount(prevCount => prevCount + 3);
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Project Milestones</CardTitle>
          <CardDescription>Loading milestones...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Project Milestones</CardTitle>
          <CardDescription>Error loading milestones</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const displayedMilestones = sortedMilestones.slice(0, displayCount);
  const hasMore = sortedMilestones.length > displayCount;

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle>Project Milestones</CardTitle>
            <CardDescription>
              {projectId && project ? `Timeline for ${project.name}` : 'Timeline across projects'}
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={handleViewAllClick}>
            View All
          </Button>
        </div>
      </CardHeader>
      <CardContent className="overflow-y-auto max-h-[350px]">
        {displayedMilestones.length === 0 ? (
          <div className="text-center py-6 text-gray-500">
            No milestones found
          </div>
        ) : (
          <div className="relative pl-6">
            {/* Timeline line */}
            <div className="absolute left-2 top-2 bottom-2 w-[2px] bg-gray-200"></div>
            
            {/* Timeline items */}
            <ul className="space-y-4">
              {displayedMilestones.map((milestone: any) => {
                const milestoneStatus = getMilestoneStatus(milestone);
                const statusClass = statusClasses[milestoneStatus as keyof typeof statusClasses] || statusClasses.planned;
                const statusIcon = statusIcons[milestoneStatus as keyof typeof statusIcons] || statusIcons.planned;
                
                return (
                  <li key={milestone.id} className="relative">
                    {/* Timeline dot */}
                    <div className={`absolute -left-6 top-1.5 w-4 h-4 rounded-full border-2 border-white z-10 ${
                      milestoneStatus === 'completed' 
                        ? 'bg-green-500' 
                        : milestoneStatus === 'delayed' 
                          ? 'bg-red-500' 
                          : milestoneStatus === 'at_risk' 
                            ? 'bg-yellow-500'
                            : milestoneStatus === 'in_progress'
                              ? 'bg-blue-500'
                              : 'bg-gray-400'
                    }`}></div>
                    
                    {/* Milestone card */}
                    <div className="bg-white p-3 rounded-md border shadow-sm">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-medium">{milestone.name}</h4>
                          {!projectId && milestone.projectName && (
                            <p className="text-xs text-gray-500 mb-1">
                              Project: {milestone.projectName}
                            </p>
                          )}
                          <p className="text-sm text-gray-600">
                            {format(new Date(milestone.date), 'MMM d, yyyy')}
                          </p>
                        </div>
                        <Badge className={statusClass}>
                          <span className="flex items-center">
                            {statusIcon}
                            {milestoneStatus.replace('_', ' ')}
                          </span>
                        </Badge>
                      </div>
                      {milestone.description && (
                        <p className="text-sm text-gray-600 mt-2">{milestone.description}</p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </CardContent>
      {hasMore && (
        <CardFooter className="border-t pt-3 pb-3">
          <Button variant="ghost" size="sm" onClick={handleShowMore} className="w-full">
            Show More
          </Button>
        </CardFooter>
      )}
    </Card>
  );
};