import { useState, useEffect } from 'react';
import { useParams, Link } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import GanttChart from '@/components/visualization/GanttChart';
import NetworkDiagram from '@/components/visualization/NetworkDiagram';
import KanbanBoard from '@/components/visualization/KanbanBoard';
import { ArrowLeft, Calendar, Network, Columns } from 'lucide-react';

export default function TaskVisualizationPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const [activeTab, setActiveTab] = useState('gantt');

  // Fetch session details
  const { data: session, isLoading: isLoadingSession } = useQuery({
    queryKey: ['/api/pull-sessions', parseInt(sessionId)],
    queryFn: () => apiRequest('GET', `/api/pull-sessions/${sessionId}`).then(res => res.json()),
    enabled: !!sessionId
  });

  // Fetch tasks for the session
  const { data: tasks, isLoading: isLoadingTasks } = useQuery({
    queryKey: ['/api/pull-sessions', parseInt(sessionId), 'tasks'],
    queryFn: () => apiRequest('GET', `/api/pull-sessions/${sessionId}/tasks`).then(res => res.json()),
    enabled: !!sessionId
  });

  // Fetch prerequisites for the session (task dependencies)
  const { data: prerequisites, isLoading: isLoadingPrerequisites } = useQuery({
    queryKey: ['/api/pull-sessions', parseInt(sessionId), 'task-prerequisites'],
    queryFn: () => apiRequest('GET', `/api/pull-sessions/${sessionId}/task-prerequisites`).then(res => res.json()),
    enabled: !!sessionId
  });

  // Prepare data for visualizations
  const prepareGanttData = () => {
    if (!tasks || !prerequisites) return { tasks: [], links: [] };
    
    return {
      tasks: tasks.map((task: any) => ({
        id: task.id,
        text: task.name,
        start_date: new Date(task.plannedStart || new Date()),
        duration: task.duration || 1,
        progress: task.completionPercentage ? task.completionPercentage / 100 : 0,
        type: "task",
        parent: 0,
        color: getStatusColor(task.status),
        responsible: task.responsible || '',
        discipline: task.discipline || '',
        function: task.function || '',
        priority: task.priority || 0
      })),
      links: prerequisites.map((link: any) => ({
        id: `${link.taskId}-${link.prerequisiteId}`,
        source: link.prerequisiteId,
        target: link.taskId,
        type: getRelationshipType(link.relationshipType),
        lag: link.lagDays || 0
      }))
    };
  };

  const prepareNetworkData = () => {
    if (!tasks || !prerequisites) return { nodes: [], edges: [] };
    
    return {
      nodes: tasks.map((task: any) => ({
        id: task.id.toString(),
        label: task.name,
        color: getStatusColor(task.status),
        title: `${task.name} (${task.status})`,
        data: {
          duration: task.duration || 1,
          function: task.function || '',
          discipline: task.discipline || '',
          responsible: task.responsible || '',
          description: task.description || '',
        }
      })),
      edges: prerequisites.map((link: any) => ({
        id: `${link.prerequisiteId}-${link.taskId}`,
        from: link.prerequisiteId.toString(),
        to: link.taskId.toString(),
        label: getLinkLabel(link.relationshipType, link.lagDays),
        arrows: "to"
      }))
    };
  };

  // Helper functions
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'not_started': return '#9ca3af'; // Gray
      case 'in_progress': return '#3b82f6'; // Blue
      case 'completed': return '#22c55e';   // Green
      case 'blocked': return '#ef4444';     // Red
      default: return '#9ca3af';
    }
  };

  const getRelationshipType = (type: string) => {
    switch (type) {
      case 'finish_to_start': return 0;  // Finish to Start
      case 'start_to_start': return 1;   // Start to Start
      case 'finish_to_finish': return 2; // Finish to Finish
      case 'start_to_finish': return 3;  // Start to Finish
      default: return 0;
    }
  };

  const getLinkLabel = (type: string, lagDays: number) => {
    let baseLabel = '';
    switch (type) {
      case 'finish_to_start': baseLabel = 'FS'; break;
      case 'start_to_start': baseLabel = 'SS'; break;
      case 'finish_to_finish': baseLabel = 'FF'; break;
      case 'start_to_finish': baseLabel = 'SF'; break;
      default: baseLabel = 'FS';
    }
    
    return lagDays ? `${baseLabel}+${lagDays}d` : baseLabel;
  };

  // Loading state
  if (isLoadingSession || isLoadingTasks || isLoadingPrerequisites) {
    return (
      <div className="container mx-auto py-10">
        <div className="text-center">
          <div className="text-2xl font-semibold mb-2">Loading visualization data...</div>
          <div className="text-muted-foreground">Please wait while we prepare your task visualizations.</div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <Link href={`/projects/${session?.projectId}/pull-planning`}>
            <Button variant="outline" className="mr-4">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to Pull Planning
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Task Visualization</h1>
            {session && (
              <p className="text-muted-foreground">
                Session: {session.name}
              </p>
            )}
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Visualization Options</span>
          </CardTitle>
        </CardHeader>
        
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="px-6">
            <TabsList className="grid w-[600px] grid-cols-3">
              <TabsTrigger value="gantt" className="flex items-center">
                <Calendar className="mr-2 h-4 w-4" />
                Gantt Chart
              </TabsTrigger>
              <TabsTrigger value="network" className="flex items-center">
                <Network className="mr-2 h-4 w-4" />
                Network Diagram
              </TabsTrigger>
              <TabsTrigger value="kanban" className="flex items-center">
                <Columns className="mr-2 h-4 w-4" />
                Kanban Board
              </TabsTrigger>
            </TabsList>
          </div>

          <CardContent className="pt-4">
            <TabsContent value="gantt" className="mt-0">
              <div className="h-[600px] border rounded-md p-4">
                {tasks && tasks.length > 0 ? (
                  <GanttChart data={prepareGanttData()} />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <p className="text-muted-foreground">No tasks found for this session.</p>
                  </div>
                )}
              </div>
            </TabsContent>
            
            <TabsContent value="network" className="mt-0">
              <div className="h-[600px] border rounded-md p-4">
                {tasks && tasks.length > 0 ? (
                  <NetworkDiagram data={prepareNetworkData()} />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <p className="text-muted-foreground">No tasks found for this session.</p>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="kanban" className="mt-0">
              <div className="h-[600px] border rounded-md p-4">
                {tasks && tasks.length > 0 ? (
                  <KanbanBoard tasks={tasks} onTaskUpdate={() => {}} />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <p className="text-muted-foreground">No tasks found for this session.</p>
                  </div>
                )}
              </div>
            </TabsContent>
          </CardContent>
        </Tabs>
      </Card>
    </div>
  );
}