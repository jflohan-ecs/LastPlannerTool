import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useParams } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { GanttChart, NetworkDiagram, KanbanBoard } from '@/components/visualization';
import { useToast } from '@/hooks/use-toast';
import { PullTask, TaskPrerequisite, pullTaskStatusEnum, taskRelationshipTypeEnum, taskDisciplineEnum } from '@shared/schema';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { apiRequest } from '@/lib/queryClient';
import PageHeader from '@/components/layout/PageHeader';
import { ArrowLeftCircle, Eye, FileText, List, Maximize2 } from 'lucide-react';
import { format, addDays, parseISO } from 'date-fns';
import Layout from '@/components/layout/Layout';

interface TaskWithRelations extends PullTask {
  prerequisites?: TaskPrerequisite[];
  successors?: TaskPrerequisite[];
}

const TaskVisualizationPage: React.FC = () => {
  const { projectId, sessionId } = useParams<{ projectId: string, sessionId: string }>();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<string>('gantt');
  const [selectedTask, setSelectedTask] = useState<TaskWithRelations | null>(null);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Fetch pull session details
  const { data: session, isLoading: isSessionLoading } = useQuery({
    queryKey: ['/api/pull-sessions', sessionId],
    queryFn: async () => {
      try {
        if (!sessionId) return null;
        const response = await fetch(`/api/pull-sessions/${sessionId}`);
        if (!response.ok) throw new Error('Failed to fetch session');
        return await response.json();
      } catch (error) {
        console.error('Error fetching session:', error);
        toast({
          title: 'Error',
          description: 'Failed to load pull session details',
          variant: 'destructive',
        });
        return null;
      }
    },
    enabled: !!sessionId
  });

  // Fetch tasks for the session
  const { data: tasks, isLoading: isTasksLoading, refetch: refetchTasks } = useQuery({
    queryKey: ['/api/pull-tasks', sessionId],
    queryFn: async () => {
      try {
        if (!sessionId) return [];
        const response = await fetch(`/api/pull-sessions/${sessionId}/tasks`);
        if (!response.ok) throw new Error('Failed to fetch tasks');
        return await response.json();
      } catch (error) {
        console.error('Error fetching tasks:', error);
        toast({
          title: 'Error',
          description: 'Failed to load tasks',
          variant: 'destructive',
        });
        return [];
      }
    },
    enabled: !!sessionId
  });

  // Fetch task prerequisites (dependencies)
  const { data: prerequisites, isLoading: isPrerequisitesLoading } = useQuery({
    queryKey: ['/api/task-prerequisites', sessionId],
    queryFn: async () => {
      try {
        if (!sessionId) return [];
        const response = await fetch(`/api/pull-sessions/${sessionId}/task-prerequisites`);
        if (!response.ok) throw new Error('Failed to fetch prerequisites');
        return await response.json();
      } catch (error) {
        console.error('Error fetching prerequisites:', error);
        toast({
          title: 'Error',
          description: 'Failed to load task dependencies',
          variant: 'destructive',
        });
        return [];
      }
    },
    enabled: !!sessionId && !!tasks
  });

  // Combine tasks with their prerequisites and successors
  const tasksWithRelations: TaskWithRelations[] = tasks?.map((task: PullTask) => {
    return {
      ...task,
      prerequisites: prerequisites?.filter((p: TaskPrerequisite) => p.taskId === task.id) || [],
      successors: prerequisites?.filter((p: TaskPrerequisite) => p.prerequisiteId === task.id) || []
    };
  }) || [];

  // Handle task click
  const handleTaskClick = (task: TaskWithRelations) => {
    setSelectedTask(task);
    setIsTaskModalOpen(true);
  };

  // Handle task status update
  const handleTaskStatusUpdate = async (taskId: number, newStatus: string) => {
    try {
      await apiRequest(`/api/pull-tasks/${taskId}`, 'PATCH', { 
        status: newStatus 
      });
      toast({
        title: 'Success',
        description: 'Task status updated',
      });
      refetchTasks();
    } catch (error) {
      console.error('Error updating task:', error);
      toast({
        title: 'Error',
        description: 'Failed to update task status',
        variant: 'destructive',
      });
    }
  };

  // Toggle fullscreen
  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  // Loading state
  const isLoading = isSessionLoading || isTasksLoading || isPrerequisitesLoading;

  if (isLoading) {
    return (
      <Layout>
        <div className="container py-6">
          <Skeleton className="h-[50px] w-full mb-4" />
          <Skeleton className="h-[500px] w-full" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className={cn(
        "container transition-all duration-300",
        isFullscreen ? "p-0 max-w-full" : "py-6"
      )}>
        <PageHeader
          title={session?.name || 'Task Visualization'}
          description={`View and manage tasks in different visualization formats`}
          actions={
            <div className="flex gap-2">
              <Button variant="outline" asChild>
                <a href={`/projects/${projectId}/pull-planning/${sessionId}`}>
                  <ArrowLeftCircle className="mr-2 h-4 w-4" />
                  Back to Pull Session
                </a>
              </Button>
              <Button variant="outline" onClick={toggleFullscreen}>
                <Maximize2 className="h-4 w-4" />
              </Button>
            </div>
          }
        />

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-6">
          <TabsList className="mb-4">
            <TabsTrigger value="gantt">
              <List className="mr-2 h-4 w-4" />
              Gantt Chart
            </TabsTrigger>
            <TabsTrigger value="network">
              <Eye className="mr-2 h-4 w-4" />
              Network Diagram
            </TabsTrigger>
            <TabsTrigger value="kanban">
              <FileText className="mr-2 h-4 w-4" />
              Kanban Board
            </TabsTrigger>
          </TabsList>

          <div className={cn("rounded-lg", isFullscreen ? "h-[calc(100vh-130px)]" : "h-[calc(100vh-220px)]")}>
            <TabsContent value="gantt" className="mt-0 h-full">
              <GanttChart 
                tasks={tasksWithRelations} 
                onTaskClick={handleTaskClick} 
              />
            </TabsContent>
            
            <TabsContent value="network" className="mt-0 h-full">
              <NetworkDiagram 
                tasks={tasksWithRelations}
                onTaskClick={handleTaskClick}
              />
            </TabsContent>
            
            <TabsContent value="kanban" className="mt-0 h-full">
              <KanbanBoard 
                tasks={tasksWithRelations}
                onTaskClick={handleTaskClick}
                onTaskMove={handleTaskStatusUpdate}
              />
            </TabsContent>
          </div>
        </Tabs>

        {/* Task Details Modal */}
        <Dialog open={isTaskModalOpen} onOpenChange={setIsTaskModalOpen}>
          <DialogContent className="max-w-lg">
            {selectedTask && (
              <>
                <DialogHeader>
                  <DialogTitle>{selectedTask.name}</DialogTitle>
                  <DialogDescription>
                    Task details and dependencies
                  </DialogDescription>
                </DialogHeader>
                
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Status</Label>
                      <Select
                        defaultValue={selectedTask.status}
                        onValueChange={(value) => handleTaskStatusUpdate(selectedTask.id, value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.values(pullTaskStatusEnum.enumValues).map((status) => (
                            <SelectItem key={status} value={status}>
                              {status.replace('_', ' ')}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Responsible</Label>
                      <Input 
                        value={selectedTask.responsible || ''} 
                        disabled 
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Discipline</Label>
                      <Input 
                        value={selectedTask.discipline?.replace('_', ' ') || 'Not specified'} 
                        disabled 
                      />
                    </div>
                    <div>
                      <Label>Function</Label>
                      <Input 
                        value={selectedTask.function || 'Not specified'} 
                        disabled 
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Scheduled Start</Label>
                      <Input 
                        value={selectedTask.scheduledStartDate ? format(new Date(selectedTask.scheduledStartDate), 'dd/MM/yy') : 'Not scheduled'} 
                        disabled 
                      />
                    </div>
                    <div>
                      <Label>Scheduled End</Label>
                      <Input 
                        value={selectedTask.scheduledEndDate ? format(new Date(selectedTask.scheduledEndDate), 'dd/MM/yy') : 'Not scheduled'} 
                        disabled 
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label>Description</Label>
                    <Textarea 
                      value={selectedTask.description || 'No description'} 
                      disabled 
                      className="h-20"
                    />
                  </div>
                  
                  {/* Dependencies */}
                  <div>
                    <Label className="mb-2 block">Dependencies</Label>
                    {selectedTask.prerequisites && selectedTask.prerequisites.length > 0 ? (
                      <div className="border rounded-md p-3 max-h-40 overflow-y-auto">
                        {selectedTask.prerequisites.map((prereq) => {
                          const prerequisiteTask = tasksWithRelations.find(t => t.id === prereq.prerequisiteId);
                          if (!prerequisiteTask) return null;
                          
                          return (
                            <div key={prereq.id} className="flex justify-between items-center py-1 border-b last:border-0">
                              <div className="text-sm">
                                {prerequisiteTask.name}
                                <span className="text-xs text-muted-foreground ml-2">
                                  ({prereq.relationshipType?.replace('_', '-') || 'finish-to-start'})
                                </span>
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {prereq.lagDays && prereq.lagDays > 0 ? `+${prereq.lagDays} days` : 'No lag'}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-sm text-muted-foreground">No dependencies</div>
                    )}
                  </div>
                </div>
                
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsTaskModalOpen(false)}>
                    Close
                  </Button>
                  <Button
                    onClick={() => {
                      window.location.href = `/projects/${projectId}/pull-planning/${sessionId}/tasks/${selectedTask.id}/edit`;
                    }}
                  >
                    Edit Task
                  </Button>
                </DialogFooter>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
};

export default TaskVisualizationPage;

// Utility function to handle CSS class names
function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}