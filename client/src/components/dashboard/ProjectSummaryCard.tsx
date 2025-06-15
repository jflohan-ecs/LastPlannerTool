import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { CalendarCheck, Clock, Group, Package, ArrowRight, Clipboard, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import { format } from "date-fns";
import { useDashboard } from "@/contexts/DashboardContext";

export default function ProjectSummaryCard() {
  const [_, setLocation] = useLocation();
  const { selectedProjectId: contextProjectId } = useDashboard();
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  
  // Fetch all projects
  const { data: projects, isLoading: projectsLoading } = useQuery({
    queryKey: ['/api/projects'],
    queryFn: () => apiRequest('GET', '/api/projects').then(res => res.json())
  });
  
  // Update local state when context changes or set first project as default
  useEffect(() => {
    if (contextProjectId) {
      // Use project from dashboard context
      setSelectedProjectId(parseInt(contextProjectId));
    } else if (projects?.length > 0 && !selectedProjectId) {
      // Default to first project if no context selection
      setSelectedProjectId(projects[0].id);
    }
  }, [contextProjectId, projects, selectedProjectId]);
  
  // Fetch tasks for the selected project
  const { data: tasks, isLoading: tasksLoading } = useQuery({
    queryKey: ['/api/projects', selectedProjectId, 'tasks'],
    queryFn: () => apiRequest('GET', `/api/projects/${selectedProjectId}/tasks`).then(res => res.json()),
    enabled: !!selectedProjectId
  });
  
  // Fetch phases for the selected project
  const { data: phases, isLoading: phasesLoading } = useQuery({
    queryKey: ['/api/projects', selectedProjectId, 'phases'],
    queryFn: () => apiRequest('GET', `/api/projects/${selectedProjectId}/phases`).then(res => res.json()),
    enabled: !!selectedProjectId
  });
  
  // Fetch constraints for the selected project
  const { data: constraints, isLoading: constraintsLoading } = useQuery({
    queryKey: ['/api/projects', selectedProjectId, 'constraints'],
    queryFn: () => apiRequest('GET', `/api/projects/${selectedProjectId}/constraints`).then(res => res.json()),
    enabled: !!selectedProjectId
  });
  
  const handleProjectClick = () => {
    if (selectedProjectId) {
      setLocation(`/projects/${selectedProjectId}`);
    }
  };
  
  // Calculate project completion percentage
  const calculateCompletion = () => {
    if (!tasks || tasks.length === 0) return 0;
    
    const completedTasks = tasks.filter((task: any) => task.status === 'completed').length;
    return Math.round((completedTasks / tasks.length) * 100);
  };
  
  const getActivePhase = () => {
    if (!phases || phases.length === 0) return "Not started";
    
    // Find the active phase or return the first phase
    const activePhase = phases.find((phase: any) => 
      phase.status === 'in_progress' || phase.status === 'active'
    );
    
    return activePhase ? activePhase.name : phases[0].name;
  };
  
  // Calculate number of days until the nearest constraint is due
  const getUrgentConstraint = () => {
    if (!constraints || constraints.length === 0) return null;
    
    const urgentConstraints = constraints
      .filter((constraint: any) => 
        constraint.status !== 'resolved' && constraint.dueDate
      )
      .sort((a: any, b: any) => 
        new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
      );
    
    return urgentConstraints.length > 0 ? urgentConstraints[0] : null;
  };
  
  const urgentConstraint = getUrgentConstraint();
  const selectedProject = projects?.find((p: any) => p.id === selectedProjectId);
  const completionPercentage = calculateCompletion();
  
  if (projectsLoading || !projects || projects.length === 0) {
    return (
      <div className="bg-white rounded-lg p-6 space-y-6">
        <Skeleton className="h-6 w-3/4 mb-4" />
        <Skeleton className="h-4 w-full mb-4" />
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    );
  }
  
  return (
    <div className="bg-white rounded-lg p-6 space-y-6">
      <div>
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-lg font-medium">
            {selectedProject?.name || "Select a project"}
          </h3>
          <Badge variant={completionPercentage > 50 ? "default" : "outline"}>
            {tasks?.length || 0} Tasks
          </Badge>
        </div>
        <p className="text-sm text-gray-500 mb-2">
          {selectedProject?.description || "No description available"}
        </p>
        <div className="flex mt-1">
          <Button 
            variant="link" 
            className="p-0 h-auto text-sm text-blue-600 flex items-center" 
            onClick={handleProjectClick}
          >
            View Project Details
            <ArrowRight className="ml-1 h-3 w-3" />
          </Button>
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="border rounded-lg p-3">
          <div className="flex items-center mb-2">
            <div className="bg-blue-100 p-2 rounded-full mr-2">
              <CalendarCheck className="h-4 w-4 text-blue-600" />
            </div>
            <span className="text-sm font-medium">Timeline</span>
          </div>
          <div>
            <p className="text-xs text-gray-500">Start Date</p>
            <p className="text-sm font-semibold">
              {selectedProject?.startDate 
                ? format(new Date(selectedProject.startDate), "MMM d, yyyy")
                : "Not set"}
            </p>
          </div>
          <div className="mt-2">
            <p className="text-xs text-gray-500">End Date</p>
            <p className="text-sm font-semibold">
              {selectedProject?.endDate 
                ? format(new Date(selectedProject.endDate), "MMM d, yyyy")
                : "Not set"}
            </p>
          </div>
        </div>
        
        <div className="border rounded-lg p-3">
          <div className="flex items-center mb-2">
            <div className="bg-green-100 p-2 rounded-full mr-2">
              <Clock className="h-4 w-4 text-green-600" />
            </div>
            <span className="text-sm font-medium">Status</span>
          </div>
          <div className="flex items-center">
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div 
                className={`h-2.5 rounded-full ${
                  completionPercentage >= 66 ? 'bg-green-600' : 
                  completionPercentage >= 33 ? 'bg-amber-500' : 'bg-blue-600'
                }`} 
                style={{ width: `${completionPercentage}%` }}
              ></div>
            </div>
            <span className="text-xs font-medium text-gray-500 ml-2">{completionPercentage}%</span>
          </div>
          <div className="mt-2">
            <p className="text-xs text-gray-500">Current Phase</p>
            {phasesLoading ? (
              <Skeleton className="h-4 w-24" />
            ) : (
              <p className="text-sm font-semibold">{getActivePhase()}</p>
            )}
          </div>
        </div>
        
        <div className="border rounded-lg p-3">
          <div className="flex items-center mb-2">
            <div className="bg-purple-100 p-2 rounded-full mr-2">
              <Clipboard className="h-4 w-4 text-purple-600" />
            </div>
            <span className="text-sm font-medium">Planning Stats</span>
          </div>
          <div>
            <p className="text-xs text-gray-500">Tasks Ready</p>
            {tasksLoading ? (
              <Skeleton className="h-4 w-12" />
            ) : (
              <p className="text-sm font-semibold">
                {`${tasks?.filter((t: any) => t.status === 'ready').length || 0} of ${tasks?.length || 0}`}
              </p>
            )}
          </div>
          <div className="mt-2">
            <p className="text-xs text-gray-500">Open Constraints</p>
            {constraintsLoading ? (
              <Skeleton className="h-4 w-12" />
            ) : (
              <p className="text-sm font-semibold">
                {constraints?.filter((c: any) => c.status !== 'resolved').length || 0}
              </p>
            )}
          </div>
        </div>
        
        <div className="border rounded-lg p-3">
          <div className="flex items-center mb-2">
            <div className="bg-red-100 p-2 rounded-full mr-2">
              <AlertCircle className="h-4 w-4 text-red-600" />
            </div>
            <span className="text-sm font-medium">Urgent Actions</span>
          </div>
          {urgentConstraint ? (
            <>
              <div>
                <p className="text-xs text-gray-500">Constraint</p>
                <p className="text-sm font-semibold text-red-600 truncate" title={urgentConstraint.description}>
                  {urgentConstraint.description.length > 25 
                    ? urgentConstraint.description.substring(0, 25) + '...' 
                    : urgentConstraint.description}
                </p>
              </div>
              <div className="mt-2">
                <p className="text-xs text-gray-500">Due Date</p>
                <p className="text-sm font-semibold">
                  {urgentConstraint.dueDate 
                    ? format(new Date(urgentConstraint.dueDate), "MMM d, yyyy")
                    : "Not set"}
                </p>
              </div>
            </>
          ) : (
            <div className="h-full flex items-center justify-center">
              <p className="text-sm text-gray-500">No urgent constraints</p>
            </div>
          )}
        </div>
      </div>
      
      {projects.length > 1 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {projects.slice(0, 3).map((project: any) => (
            <Button
              key={project.id}
              variant={project.id === selectedProjectId ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedProjectId(project.id)}
              className="text-xs"
            >
              {project.name}
            </Button>
          ))}
          {projects.length > 3 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation('/projects')}
              className="text-xs"
            >
              View All
            </Button>
          )}
        </div>
      )}
    </div>
  );
}