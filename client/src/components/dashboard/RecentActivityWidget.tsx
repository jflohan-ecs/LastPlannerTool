import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useLocation } from 'wouter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { format, formatDistance } from 'date-fns';
import { 
  CheckCircle, 
  AlertCircle, 
  Calendar, 
  FilePlus, 
  FileEdit, 
  BarChart, 
  Link as LinkIcon,
  User,
  ArrowRight
} from 'lucide-react';

interface ActivityItem {
  id: number;
  type: 'task' | 'milestone' | 'constraint' | 'commitment' | 'session' | 'project';
  action: 'created' | 'updated' | 'completed' | 'due_soon' | 'at_risk' | 'overdue' | 'deleted';
  title: string;
  description?: string;
  timestamp: Date;
  projectId: number;
  projectName?: string;
  entityId: number;
  url: string;
}

export default function RecentActivityWidget() {
  const [_, setLocation] = useLocation();
  const [selectedTab, setSelectedTab] = useState<string>('all');
  
  // Fetch all activities
  const { data: projects } = useQuery({
    queryKey: ['/api/projects'],
    queryFn: () => apiRequest('GET', '/api/projects').then(res => res.json())
  });
  
  // Fetch milestone data for activity generation
  const { data: allMilestones, isLoading: milestonesLoading } = useQuery({
    queryKey: ['/api/milestones'],
    queryFn: async () => {
      if (!projects || projects.length === 0) return [];
      
      const allMilestones = await Promise.all(
        projects.map((project: any) => 
          apiRequest('GET', `/api/projects/${project.id}/milestones`)
            .then(res => res.json())
            .then(milestones => milestones.map((m: any) => ({
              ...m,
              projectName: project.name
            })))
        )
      );
      
      return allMilestones.flat();
    },
    enabled: !!projects && projects.length > 0
  });
  
  // Fetch task data for activity generation
  const { data: allTasks, isLoading: tasksLoading } = useQuery({
    queryKey: ['/api/tasks'],
    queryFn: async () => {
      if (!projects || projects.length === 0) return [];
      
      const allTasks = await Promise.all(
        projects.map((project: any) => 
          apiRequest('GET', `/api/projects/${project.id}/tasks`)
            .then(res => res.json())
            .then(tasks => tasks.map((t: any) => ({
              ...t,
              projectName: project.name
            })))
        )
      );
      
      return allTasks.flat();
    },
    enabled: !!projects && projects.length > 0
  });
  
  // Fetch constraint data for activity generation
  const { data: allConstraints, isLoading: constraintsLoading } = useQuery({
    queryKey: ['/api/constraints'],
    queryFn: async () => {
      if (!projects || projects.length === 0) return [];
      
      const allConstraints = await Promise.all(
        projects.map((project: any) => 
          apiRequest('GET', `/api/projects/${project.id}/constraints`)
            .then(res => res.json())
            .then(constraints => constraints.map((c: any) => ({
              ...c,
              projectName: project.name
            })))
        )
      );
      
      return allConstraints.flat();
    },
    enabled: !!projects && projects.length > 0
  });
  
  // Generate recent activity from fetched data
  const generateActivities = (): ActivityItem[] => {
    const activities: ActivityItem[] = [];
    
    // Add milestone activities
    if (allMilestones && allMilestones.length > 0) {
      allMilestones.forEach((milestone: any) => {
        const milestoneDate = new Date(milestone.date);
        const today = new Date();
        const daysDiff = Math.ceil((milestoneDate.getTime() - today.getTime()) / (1000 * 3600 * 24));
        
        // Recently created milestones
        activities.push({
          id: milestone.id * 1000 + 1,
          type: 'milestone',
          action: 'created',
          title: `Milestone created: ${milestone.name}`,
          description: milestone.description || `Target date: ${format(new Date(milestone.date), 'dd MMM yyyy')}`,
          timestamp: new Date(milestone.createdAt || Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
          projectId: milestone.projectId,
          projectName: milestone.projectName,
          entityId: milestone.id,
          url: `/projects/${milestone.projectId}/milestones`
        });
        
        // Due soon milestones
        if (daysDiff > 0 && daysDiff <= 5) {
          activities.push({
            id: milestone.id * 1000 + 2,
            type: 'milestone',
            action: 'due_soon',
            title: `Milestone approaching: ${milestone.name}`,
            description: `Due in ${daysDiff} days (${format(milestoneDate, 'dd MMM yyyy')})`,
            timestamp: new Date(Date.now() - Math.random() * 2 * 24 * 60 * 60 * 1000),
            projectId: milestone.projectId,
            projectName: milestone.projectName,
            entityId: milestone.id,
            url: `/projects/${milestone.projectId}/milestones`
          });
        }
        
        // Overdue milestones
        if (daysDiff < 0 && milestone.status !== 'completed') {
          activities.push({
            id: milestone.id * 1000 + 3,
            type: 'milestone',
            action: 'overdue',
            title: `Milestone overdue: ${milestone.name}`,
            description: `Overdue by ${Math.abs(daysDiff)} days (${format(milestoneDate, 'dd MMM yyyy')})`,
            timestamp: new Date(Date.now() - Math.random() * 1 * 24 * 60 * 60 * 1000),
            projectId: milestone.projectId,
            projectName: milestone.projectName,
            entityId: milestone.id,
            url: `/projects/${milestone.projectId}/milestones`
          });
        }
        
        // At risk milestones
        if (milestone.status === 'at_risk') {
          activities.push({
            id: milestone.id * 1000 + 4,
            type: 'milestone',
            action: 'at_risk',
            title: `Milestone at risk: ${milestone.name}`,
            description: `Scheduled for ${format(milestoneDate, 'dd MMM yyyy')}`,
            timestamp: new Date(Date.now() - Math.random() * 3 * 24 * 60 * 60 * 1000),
            projectId: milestone.projectId,
            projectName: milestone.projectName,
            entityId: milestone.id,
            url: `/projects/${milestone.projectId}/milestones`
          });
        }
        
        // Completed milestones
        if (milestone.status === 'completed') {
          activities.push({
            id: milestone.id * 1000 + 5,
            type: 'milestone',
            action: 'completed',
            title: `Milestone completed: ${milestone.name}`,
            description: `Completed on ${format(milestoneDate, 'dd MMM yyyy')}`,
            timestamp: new Date(Date.now() - Math.random() * 5 * 24 * 60 * 60 * 1000),
            projectId: milestone.projectId,
            projectName: milestone.projectName,
            entityId: milestone.id,
            url: `/projects/${milestone.projectId}/milestones`
          });
        }
      });
    }
    
    // Add task activities
    if (allTasks && allTasks.length > 0) {
      allTasks.forEach((task: any, index: number) => {
        // Recently created tasks
        activities.push({
          id: (task.id || index) * 1000 + 6,
          type: 'task',
          action: 'created',
          title: `Task created: ${task.name}`,
          description: task.description || `Duration: ${task.duration} days`,
          timestamp: new Date(task.createdAt || Date.now() - Math.random() * 6 * 24 * 60 * 60 * 1000),
          projectId: task.projectId,
          projectName: task.projectName,
          entityId: task.id || index,
          url: `/projects/${task.projectId}/tasks`
        });
        
        // Completed tasks
        if (task.status === 'completed') {
          activities.push({
            id: (task.id || index) * 1000 + 7,
            type: 'task',
            action: 'completed',
            title: `Task completed: ${task.name}`,
            description: task.description || `Duration: ${task.duration} days`,
            timestamp: new Date(task.updatedAt || Date.now() - Math.random() * 4 * 24 * 60 * 60 * 1000),
            projectId: task.projectId,
            projectName: task.projectName,
            entityId: task.id || index,
            url: `/projects/${task.projectId}/tasks`
          });
        }
        
        // Tasks ready for make-ready process
        if (task.status === 'ready') {
          activities.push({
            id: (task.id || index) * 1000 + 8,
            type: 'task',
            action: 'updated',
            title: `Task ready: ${task.name}`,
            description: `Task is ready for execution (${task.readinessPercentage}% ready)`,
            timestamp: new Date(task.updatedAt || Date.now() - Math.random() * 3 * 24 * 60 * 60 * 1000),
            projectId: task.projectId,
            projectName: task.projectName,
            entityId: task.id || index,
            url: `/projects/${task.projectId}/tasks`
          });
        }
      });
    }
    
    // Add constraint activities
    if (allConstraints && allConstraints.length > 0) {
      allConstraints.forEach((constraint: any, index: number) => {
        // New constraints
        activities.push({
          id: (constraint.id || index) * 1000 + 9,
          type: 'constraint',
          action: 'created',
          title: `Constraint identified: ${constraint.type}`,
          description: constraint.description || 'No description provided',
          timestamp: new Date(constraint.createdAt || Date.now() - Math.random() * 5 * 24 * 60 * 60 * 1000),
          projectId: constraint.projectId || 1,
          projectName: constraint.projectName,
          entityId: constraint.id || index,
          url: `/projects/${constraint.projectId || 1}/constraints`
        });
        
        // Resolved constraints
        if (constraint.status === 'resolved') {
          activities.push({
            id: (constraint.id || index) * 1000 + 10,
            type: 'constraint',
            action: 'completed',
            title: `Constraint resolved: ${constraint.type}`,
            description: constraint.resolution || constraint.description || 'No description provided',
            timestamp: new Date(constraint.updatedAt || Date.now() - Math.random() * 2 * 24 * 60 * 60 * 1000),
            projectId: constraint.projectId || 1,
            projectName: constraint.projectName,
            entityId: constraint.id || index,
            url: `/projects/${constraint.projectId || 1}/constraints`
          });
        }
        
        // Blocked constraints
        if (constraint.status === 'blocked') {
          activities.push({
            id: (constraint.id || index) * 1000 + 11,
            type: 'constraint',
            action: 'at_risk',
            title: `Constraint blocked: ${constraint.type}`,
            description: constraint.description || 'No description provided',
            timestamp: new Date(constraint.updatedAt || Date.now() - Math.random() * 1 * 24 * 60 * 60 * 1000),
            projectId: constraint.projectId || 1,
            projectName: constraint.projectName,
            entityId: constraint.id || index,
            url: `/projects/${constraint.projectId || 1}/constraints`
          });
        }
      });
    }
    
    // Sort activities by timestamp (newest first)
    return activities.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  };
  
  const activities = generateActivities();
  
  // Filter activities based on selected tab
  const filteredActivities = activities.filter((activity) => {
    if (selectedTab === 'all') return true;
    if (selectedTab === 'milestones') return activity.type === 'milestone';
    if (selectedTab === 'tasks') return activity.type === 'task';
    if (selectedTab === 'constraints') return activity.type === 'constraint';
    if (selectedTab === 'alerts') return activity.action === 'at_risk' || activity.action === 'overdue' || activity.action === 'due_soon';
    return true;
  });
  
  // Get the appropriate icon for an activity
  const getActivityIcon = (activity: ActivityItem) => {
    // Icons based on action
    if (activity.action === 'completed') return <CheckCircle className="text-green-500" />;
    if (activity.action === 'at_risk' || activity.action === 'overdue') return <AlertCircle className="text-red-500" />;
    if (activity.action === 'due_soon') return <Calendar className="text-amber-500" />;
    
    // Icons based on type
    if (activity.type === 'milestone') return <Calendar className="text-blue-500" />;
    if (activity.type === 'task') return <BarChart className="text-purple-500" />;
    if (activity.type === 'constraint') return <LinkIcon className="text-slate-500" />;
    if (activity.type === 'project') return <FilePlus className="text-green-500" />;
    
    // Default icon
    return <FileEdit className="text-gray-500" />;
  };
  
  // Get badge for activity
  const getActivityBadge = (activity: ActivityItem) => {
    if (activity.action === 'completed') return <Badge variant="success">Completed</Badge>;
    if (activity.action === 'overdue') return <Badge variant="destructive">Overdue</Badge>;
    if (activity.action === 'at_risk') return <Badge variant="outline" className="border-amber-500 text-amber-500">At Risk</Badge>;
    if (activity.action === 'due_soon') return <Badge variant="outline">Coming Up</Badge>;
    if (activity.action === 'created') return <Badge variant="default">New</Badge>;
    if (activity.action === 'updated') return <Badge variant="secondary">Updated</Badge>;
    return null;
  };
  
  const handleViewItem = (activity: ActivityItem) => {
    setLocation(activity.url);
  };
  
  if (milestonesLoading || tasksLoading || constraintsLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Loading recent updates...</CardDescription>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[300px] w-full" />
        </CardContent>
      </Card>
    );
  }
  
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>
          Latest updates from across all projects
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="all" value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList className="grid grid-cols-5 mb-4">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="milestones">Milestones</TabsTrigger>
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
            <TabsTrigger value="constraints">Constraints</TabsTrigger>
            <TabsTrigger value="alerts">Alerts</TabsTrigger>
          </TabsList>
          
          <TabsContent value={selectedTab} className="mt-0">
            {filteredActivities.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No recent activity found
              </div>
            ) : (
              <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2">
                {filteredActivities.slice(0, 7).map((activity) => (
                  <div 
                    key={activity.id} 
                    className="flex items-start space-x-3 p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center">
                      {getActivityIcon(activity)}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-sm font-medium">
                          {activity.title}
                        </h4>
                        {getActivityBadge(activity)}
                      </div>
                      
                      <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                        {activity.description}
                      </p>
                      
                      <div className="flex items-center mt-2 text-xs text-gray-500">
                        <span>{activity.projectName}</span>
                        <span className="mx-1">•</span>
                        <span>{formatDistance(activity.timestamp, new Date(), { addSuffix: true })}</span>
                      </div>
                    </div>
                    
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="shrink-0"
                      onClick={() => handleViewItem(activity)}
                    >
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                
                {filteredActivities.length > 7 && (
                  <div className="text-center pt-2">
                    <Button variant="link" size="sm" onClick={() => setLocation('/activity')}>
                      View all activity
                    </Button>
                  </div>
                )}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}