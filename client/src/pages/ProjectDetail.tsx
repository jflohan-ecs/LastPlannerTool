import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useParams } from "wouter";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, Clock, AlertTriangle, Building2, Users, FileText, CheckCircle2, CalendarDays, MoveRight, LayoutPanelLeft } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { format } from "date-fns";

// Project detail tabs
type TabType = "overview" | "phases" | "tasks" | "constraints";

export default function ProjectDetail() {
  const params = useParams();
  const projectId = params.projectId || '';
  const navigate = useNavigate();
  const [_, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<TabType>("overview");

  // Fetch project details
  const { data: project, isLoading, isError } = useQuery({
    queryKey: ['/api/projects', parseInt(projectId)],
    queryFn: () => apiRequest('GET', `/api/projects/${projectId}`).then(res => res.json()),
    enabled: !!projectId
  });

  // Fetch project phases
  const { data: phases } = useQuery({
    queryKey: ['/api/projects', parseInt(projectId), 'phases'],
    queryFn: () => apiRequest('GET', `/api/projects/${projectId}/phases`).then(res => res.json()),
    enabled: !!projectId
  });

  // Fetch project tasks
  const { data: tasks } = useQuery({
    queryKey: ['/api/projects', parseInt(projectId), 'tasks'],
    queryFn: () => apiRequest('GET', `/api/projects/${projectId}/tasks`).then(res => res.json()),
    enabled: !!projectId
  });

  // Fetch project constraints
  const { data: constraints } = useQuery({
    queryKey: ['/api/projects', parseInt(projectId), 'constraints'],
    queryFn: () => apiRequest('GET', `/api/projects/${projectId}/constraints`).then(res => res.json()),
    enabled: !!projectId
  });

  if (isLoading) {
    return (
      <div className="container mx-auto p-4">
        <p>Loading project details...</p>
      </div>
    );
  }

  if (isError || !project) {
    return (
      <div className="container mx-auto p-4">
        <p className="text-red-500">Error loading project details. Please try again.</p>
        <Button variant="outline" onClick={() => setLocation('/projects')}>
          Back to Projects
        </Button>
      </div>
    );
  }

  // Helper function to get status badge
  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { color: string, icon: JSX.Element }> = {
      'active': { color: 'bg-green-100 text-green-800', icon: <CheckCircle2 className="h-4 w-4 mr-1" /> },
      'on-hold': { color: 'bg-yellow-100 text-yellow-800', icon: <AlertTriangle className="h-4 w-4 mr-1" /> },
      'completed': { color: 'bg-blue-100 text-blue-800', icon: <CheckCircle2 className="h-4 w-4 mr-1" /> },
      'delayed': { color: 'bg-red-100 text-red-800', icon: <AlertTriangle className="h-4 w-4 mr-1" /> }
    };

    const config = statusConfig[status.toLowerCase()] || { color: 'bg-gray-100 text-gray-800', icon: <Clock className="h-4 w-4 mr-1" /> };
    
    return (
      <Badge className={`${config.color} flex items-center`}>
        {config.icon}
        {status}
      </Badge>
    );
  };

  return (
    <div className="container mx-auto p-4">
      <div className="mb-6">
        <Breadcrumb>
          <BreadcrumbItem>
            <BreadcrumbLink onClick={() => setLocation('/projects')}>Projects</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbItem>
            <BreadcrumbLink>{project.name}</BreadcrumbLink>
          </BreadcrumbItem>
        </Breadcrumb>
      </div>

      <div className="mb-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4">
          <div>
            <h1 className="text-2xl font-bold">{project.name}</h1>
            <p className="text-gray-500">{project.description || "No description provided"}</p>
          </div>
          <div className="mt-2 md:mt-0">
            {getStatusBadge(project.status)}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="flex items-center p-4">
              <Calendar className="h-5 w-5 mr-2 text-primary" />
              <div>
                <p className="text-sm text-gray-500">Timeline</p>
                <p className="font-medium">
                  {format(new Date(project.startDate), 'MMM d, yyyy')} - {format(new Date(project.endDate), 'MMM d, yyyy')}
                </p>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="flex items-center p-4">
              <Building2 className="h-5 w-5 mr-2 text-primary" />
              <div>
                <p className="text-sm text-gray-500">Phases</p>
                <p className="font-medium">{phases?.length || 0} Phases</p>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="flex items-center p-4">
              <FileText className="h-5 w-5 mr-2 text-primary" />
              <div>
                <p className="text-sm text-gray-500">Tasks</p>
                <p className="font-medium">{tasks?.length || 0} Tasks</p>
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Planning Tools Section */}
        <div className="mt-6">
          <h3 className="text-lg font-medium mb-3">Planning Tools</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button 
              variant="outline" 
              className="flex justify-between items-center h-auto py-3"
              onClick={() => navigate(`/projects/${projectId}/lookahead-planning`)}
            >
              <div className="flex items-center">
                <CalendarDays className="h-5 w-5 mr-2 text-primary" />
                <div className="text-left">
                  <p className="font-medium">Lookahead Planning</p>
                  <p className="text-sm text-gray-500">Constraint management & 6-week planning</p>
                </div>
              </div>
              <MoveRight className="h-4 w-4 ml-2" />
            </Button>

            <Button 
              variant="outline" 
              className="flex justify-between items-center h-auto py-3"
              onClick={() => navigate(`/projects/${projectId}/pull-planning`)}
            >
              <div className="flex items-center">
                <LayoutPanelLeft className="h-5 w-5 mr-2 text-primary" />
                <div className="text-left">
                  <p className="font-medium">Pull Planning</p>
                  <p className="text-sm text-gray-500">Session-based activity sequencing</p>
                </div>
              </div>
              <MoveRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TabType)} className="w-full mt-6">
        <TabsList className="w-full justify-start">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="phases">Phases</TabsTrigger>
          <TabsTrigger value="tasks">Tasks</TabsTrigger>
          <TabsTrigger value="constraints">Constraints</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Project Overview</CardTitle>
              <CardDescription>Key information about this project</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h3 className="font-medium">Description</h3>
                  <p>{project.description || "No description provided"}</p>
                </div>
                
                <Separator />
                
                <div>
                  <h3 className="font-medium mb-2">Key Metrics</h3>
                  <ul className="space-y-2">
                    <li className="flex items-center">
                      <span className="text-gray-500 min-w-[180px]">Total Tasks:</span>
                      <span>{tasks?.length || 0}</span>
                    </li>
                    <li className="flex items-center">
                      <span className="text-gray-500 min-w-[180px]">Active Constraints:</span>
                      <span>{constraints?.filter((c: any) => c.status !== 'resolved').length || 0}</span>
                    </li>
                    <li className="flex items-center">
                      <span className="text-gray-500 min-w-[180px]">Status:</span>
                      <span>{getStatusBadge(project.status)}</span>
                    </li>
                  </ul>
                </div>
                
                <Separator />
                
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => setLocation(`/projects/${projectId}/milestones`)}>
                    <Calendar className="h-4 w-4 mr-2" />
                    View Milestones
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="phases" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Project Phases</CardTitle>
              <CardDescription>Timeline and sequence of work</CardDescription>
            </CardHeader>
            <CardContent>
              {phases?.length > 0 ? (
                <div className="space-y-4">
                  {phases.map((phase: any) => (
                    <Card key={phase.id} className="relative">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-medium text-lg">{phase.name}</h3>
                            <p className="text-sm text-gray-500">
                              {format(new Date(phase.startDate), 'MMM d, yyyy')} - {format(new Date(phase.endDate), 'MMM d, yyyy')}
                            </p>
                          </div>
                          <div className="text-sm font-medium">
                            Order: {phase.order}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <p>No phases defined for this project yet.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="tasks" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Project Tasks</CardTitle>
              <CardDescription>Work items and their status</CardDescription>
            </CardHeader>
            <CardContent>
              {tasks?.length > 0 ? (
                <div className="space-y-4">
                  {tasks.map((task: any) => (
                    <Card key={task.id} className="relative">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-medium text-lg">{task.name}</h3>
                            <p className="text-sm text-gray-500">
                              {task.description}
                            </p>
                          </div>
                          <Badge className={
                            task.status === 'completed' ? 'bg-green-100 text-green-800' :
                            task.status === 'delayed' ? 'bg-red-100 text-red-800' :
                            task.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                            'bg-gray-100 text-gray-800'
                          }>
                            {task.status}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <p>No tasks defined for this project yet.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="constraints" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Project Constraints</CardTitle>
              <CardDescription>Issues that need resolution</CardDescription>
            </CardHeader>
            <CardContent>
              {constraints?.length > 0 ? (
                <div className="space-y-4">
                  {constraints.map((constraint: any) => (
                    <Card key={constraint.id} className="relative">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-medium text-lg">{constraint.description}</h3>
                            <div className="flex items-center space-x-2 mt-1">
                              <Badge variant="outline">Type: {constraint.type}</Badge>
                              <Badge className={
                                constraint.status === 'resolved' ? 'bg-green-100 text-green-800' :
                                constraint.status === 'blocked' ? 'bg-red-100 text-red-800' :
                                'bg-blue-100 text-blue-800'
                              }>
                                {constraint.status}
                              </Badge>
                            </div>
                          </div>
                          {constraint.dueDate && (
                            <div className="text-sm text-gray-500">
                              Due: {format(new Date(constraint.dueDate), 'MMM d, yyyy')}
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <p>No constraints identified for this project yet.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}