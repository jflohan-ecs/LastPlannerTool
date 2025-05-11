import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { apiRequest } from '@/lib/queryClient';
import { addDays, isBefore, isAfter, differenceInDays } from 'date-fns';
import { formatDateWithMonth } from '@/utils/dateFormatters';
import { AlertCircle, AlertTriangle, CalendarClock } from 'lucide-react';

interface MilestoneAlertsProps {
  projectId?: number;
  maxAlerts?: number;
}

export const MilestoneAlerts: React.FC<MilestoneAlertsProps> = ({ 
  projectId, 
  maxAlerts = 3 
}) => {
  const [_, setLocation] = useLocation();

  // Fetch projects if no specific projectId is provided
  const { data: projects } = useQuery({
    queryKey: ['/api/projects'],
    queryFn: () => apiRequest('GET', '/api/projects').then(res => res.json()),
    enabled: !projectId
  });

  // Get milestones for the specific project or all projects
  const { data: milestones, isLoading, isError } = useQuery({
    queryKey: ['/api/projects', projectId, 'milestones-alerts'],
    queryFn: () => projectId 
      ? apiRequest('GET', `/api/projects/${projectId}/milestones`).then(res => res.json())
      : Promise.all((projects || []).map((project: any) => 
          apiRequest('GET', `/api/projects/${project.id}/milestones`)
            .then(res => res.json())
            .then(data => data.map((milestone: any) => ({
              ...milestone,
              projectName: project.name,
              projectId: project.id
            })))
        )).then(results => results.flat()),
    enabled: !!projectId || (!!projects && projects.length > 0)
  });

  const today = new Date();

  const getAlertMilestones = () => {
    if (!milestones || !milestones.length) return [];

    const alertCategories: {
      overdue: any[];
      upcoming: any[];
      atRisk: any[];
    } = {
      overdue: [],
      upcoming: [],
      atRisk: []
    };

    milestones.forEach((milestone: any) => {
      const milestoneDate = new Date(milestone.date);
      
      // Skip completed milestones
      if (milestone.status === 'completed') return;
      
      // Overdue (past due and not completed)
      if (isBefore(milestoneDate, today) && milestone.status !== 'completed') {
        alertCategories.overdue.push({
          ...milestone,
          alertType: 'overdue',
          daysDiff: Math.abs(differenceInDays(milestoneDate, today))
        });
      }
      // Upcoming (within next 7 days)
      else if (isBefore(milestoneDate, addDays(today, 7))) {
        alertCategories.upcoming.push({
          ...milestone,
          alertType: 'upcoming',
          daysDiff: differenceInDays(milestoneDate, today)
        });
      }
      // At risk (marked as at_risk)
      else if (milestone.status === 'at_risk') {
        alertCategories.atRisk.push({
          ...milestone,
          alertType: 'at_risk',
          daysDiff: differenceInDays(milestoneDate, today)
        });
      }
    });
    
    // Sort each category by date
    Object.keys(alertCategories).forEach(key => {
      alertCategories[key as keyof typeof alertCategories].sort((a, b) => {
        const dateA = new Date(a.date).getTime();
        const dateB = new Date(b.date).getTime();
        return dateA - dateB;
      });
    });
    
    // Combine the categories with priorities: overdue first, then upcoming, then at risk
    const combinedAlerts = [
      ...alertCategories.overdue,
      ...alertCategories.upcoming,
      ...alertCategories.atRisk
    ];
    
    return combinedAlerts.slice(0, maxAlerts);
  };

  const alertMilestones = getAlertMilestones();

  const handleViewMilestone = (milestone: any) => {
    setLocation(`/projects/${milestone.projectId}/milestones`);
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Milestone Alerts</CardTitle>
          <CardDescription>Loading alerts...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Milestone Alerts</CardTitle>
          <CardDescription>Error loading milestone alerts</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Milestone Alerts</CardTitle>
        <CardDescription>
          Upcoming and overdue milestones requiring attention
        </CardDescription>
      </CardHeader>
      <CardContent>
        {alertMilestones.length === 0 ? (
          <div className="text-center py-4 text-gray-500">
            No milestone alerts at this time
          </div>
        ) : (
          <div className="space-y-3">
            {alertMilestones.map((milestone: any) => {
              let icon, variant, title, description;

              if (milestone.alertType === 'overdue') {
                icon = <AlertCircle className="h-5 w-5" />;
                variant = 'destructive';
                title = 'Overdue Milestone';
                description = `"${milestone.name}" is overdue by ${milestone.daysDiff} day${milestone.daysDiff !== 1 ? 's' : ''}`;
              } else if (milestone.alertType === 'upcoming') {
                icon = <CalendarClock className="h-5 w-5" />;
                variant = 'default';
                title = 'Upcoming Milestone';
                description = `"${milestone.name}" is due in ${milestone.daysDiff} day${milestone.daysDiff !== 1 ? 's' : ''}`;
              } else {
                icon = <AlertTriangle className="h-5 w-5" />;
                variant = 'warning';
                title = 'At Risk Milestone';
                description = `"${milestone.name}" is marked at risk`;
              }

              if (!projectId && milestone.projectName) {
                description += ` (Project: ${milestone.projectName})`;
              }

              return (
                <Alert key={milestone.id} variant={variant as 'default' | 'destructive'}>
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        {icon}
                        <AlertTitle>{title}</AlertTitle>
                      </div>
                      <AlertDescription className="mt-1">
                        {description}
                        <div className="text-sm mt-1">
                          Due: {formatDateWithMonth(new Date(milestone.date))}
                        </div>
                      </AlertDescription>
                    </div>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleViewMilestone(milestone)}
                      className="self-start ml-8 mt-2 sm:mt-0 sm:ml-0"
                    >
                      View
                    </Button>
                  </div>
                </Alert>
              );
            })}
            
            {alertMilestones.length >= maxAlerts && (
              <div className="text-center">
                <Button 
                  variant="link" 
                  onClick={() => setLocation(projectId ? `/projects/${projectId}/milestones` : '/milestones')}
                >
                  View all alerts
                </Button>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};