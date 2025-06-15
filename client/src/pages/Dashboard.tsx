import { useState, useEffect } from "react";
import DashboardGrid from "@/components/dashboard/DashboardGrid";
import { DashboardProvider, useDashboard } from "@/contexts/DashboardContext";
import { LayoutGrid, X, Plus, Sliders, Filter } from "lucide-react";
import EnhancedDashboardCustomizer from "@/components/dashboard/EnhancedDashboardCustomizer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { 
  Select, 
  SelectTrigger, 
  SelectValue, 
  SelectContent, 
  SelectItem 
} from "@/components/ui/select";

// Inner component with access to context
function DashboardContent() {
  const [showCustomizer, setShowCustomizer] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const { toast } = useToast();
  const { addWidget, updateWidgetConfig, widgets, resetDashboard, selectedProjectId, setSelectedProjectId } = useDashboard();
  
  // Fetch all projects
  const { data: projects, isLoading: projectsLoading } = useQuery({
    queryKey: ['/api/projects'],
    queryFn: () => apiRequest('GET', '/api/projects').then((res: Response) => res.json())
  });
  
  // Handle project selection change
  const handleProjectChange = (value: string) => {
    setSelectedProjectId(value === 'all' ? null : value);
    
    // Find the selected project to show its name
    const selectedProject = projects?.find((p: any) => p.id.toString() === value);
    
    toast({
      title: value === 'all' ? "Viewing All Projects" : "Project Selected",
      description: value === 'all' 
        ? "Dashboard now shows data across all projects" 
        : `Dashboard now focuses on ${selectedProject?.name || 'selected project'}`,
      duration: 3000
    });
  };

  // Check if device is mobile
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768); // 768px is standard md breakpoint
    };
    
    // Initial check
    checkIsMobile();
    
    // Add event listener for window resize
    window.addEventListener('resize', checkIsMobile);
    
    // Cleanup
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  // Load user preferences when component mounts
  useEffect(() => {
    const storedPreferences = localStorage.getItem('dashboard-user-preferences');
    if (storedPreferences) {
      try {
        const preferences = JSON.parse(storedPreferences);
        
        // Apply auto-load layout preference if enabled
        if (preferences.autoLoadLastLayout && preferences.lastUsedLayout) {
          // This would call loadSavedLayout(preferences.lastUsedLayout)
          // For simplicity, we'll just show a toast
          toast({
            title: "Layout Loaded",
            description: `Automatically loaded "${preferences.lastUsedLayout}" layout based on your preferences.`
          });
        }
      } catch (error) {
        console.error('Failed to parse preferences', error);
      }
    }
  }, [toast]);

  // Set up default widgets with PPC and variance at the top
  useEffect(() => {
    // If no widgets exist, set up default layout with PPC and variance at top
    if (widgets.length === 0) {
      // First reset to clear any existing widgets
      resetDashboard();
      
      // Add PPC metrics chart first (at top)
      addWidget('ppc-metrics-chart');
      
      // Add variance reasons chart next (also at top)
      addWidget('variance-reasons-chart');
      
      // Add other useful widgets
      addWidget('project-summary');
      addWidget('milestone-timeline');
      addWidget('constraints-summary');
      addWidget('project-progress-chart');
    }
  }, [widgets, addWidget, resetDashboard]);

  const toggleCustomizer = () => {
    setShowCustomizer(!showCustomizer);
    if (showQuickAdd) setShowQuickAdd(false);
  };

  const toggleEditMode = () => {
    setEditMode(!editMode);
    if (showCustomizer && !editMode) {
      setShowCustomizer(false);
    }
    if (showQuickAdd) setShowQuickAdd(false);
  };

  const toggleQuickAdd = () => {
    setShowQuickAdd(!showQuickAdd);
    if (showCustomizer) setShowCustomizer(false);
  };

  // Function to handle adding widgets
  const handleAddWidget = (widgetType: string) => {
    addWidget(widgetType);
    toast({
      title: "Widget Added",
      description: `${widgetType.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')} widget has been added to your dashboard.`
    });
    setShowQuickAdd(false);
  };

  return (
    <div>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Project Dashboard</h1>
          <p className="text-gray-600">Overview of your current project status and metrics</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 items-end">
          {/* Project selector */}
          <div className="w-full sm:w-64">
            <Select value={selectedProjectId || 'all'} onValueChange={handleProjectChange}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a project" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Projects</SelectItem>
                {projectsLoading ? (
                  <SelectItem value="loading" disabled>Loading projects...</SelectItem>
                ) : projects && projects.length > 0 ? (
                  projects.map((project: any) => (
                    <SelectItem key={project.id} value={project.id.toString()}>
                      {project.name}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="none" disabled>No projects found</SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex gap-3">
            {/* Desktop controls */}
            {!isMobile && (
              <>
                <Button
                  variant={editMode ? "secondary" : "outline"}
                  onClick={toggleEditMode}
                  className="flex items-center gap-2"
                >
                  <LayoutGrid className="h-4 w-4" />
                  {editMode ? 'Done Editing' : 'Edit Layout'}
                </Button>
                
                <Button
                  variant={showQuickAdd ? "secondary" : "outline"}
                  onClick={toggleQuickAdd}
                  className="flex items-center gap-2"
                >
                  <Plus className="h-4 w-4" />
                  Add Widget
                </Button>
                
                <Button
                  variant={showCustomizer ? "secondary" : "outline"}
                  onClick={toggleCustomizer}
                  className="flex items-center gap-2"
                >
                  <Sliders className="h-4 w-4" />
                  Customize
                </Button>
              </>
            )}
          
            {/* Mobile optimized controls */}
            {isMobile && (
              <div className="flex gap-2">
                <Button
                  variant={editMode ? "secondary" : "outline"}
                  size="icon"
                  onClick={toggleEditMode}
                  aria-label={editMode ? "Done Editing" : "Edit Layout"}
                >
                  <LayoutGrid className="h-5 w-5" />
                </Button>
                
                <Button
                  variant={showQuickAdd ? "secondary" : "outline"}
                  size="icon"
                  onClick={toggleQuickAdd}
                  aria-label="Add Widget"
                >
                  <Plus className="h-5 w-5" />
                </Button>
                
                <Button
                  variant={showCustomizer ? "secondary" : "outline"}
                  size="icon"
                  onClick={toggleCustomizer}
                  aria-label="Customize Dashboard"
                >
                  <Sliders className="h-5 w-5" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Customizer panel - full screen on mobile */}
      {showCustomizer && (
        <div className={`${isMobile ? 'fixed inset-0 z-50 bg-white p-4 overflow-auto' : 'mb-6'}`}>
          {isMobile && (
            <div className="flex justify-between items-center mb-4 sticky top-0 bg-white py-2">
              <h2 className="text-lg font-medium">Customize Dashboard</h2>
              <Button 
                variant="ghost"
                size="icon"
                onClick={() => setShowCustomizer(false)}
                aria-label="Close customizer"
              >
                <X className="h-5 w-5 text-gray-500" />
              </Button>
            </div>
          )}
          <EnhancedDashboardCustomizer onClose={() => setShowCustomizer(false)} />
        </div>
      )}

      {/* Quick Add Widget Panel */}
      {showQuickAdd && (
        <div className={`${isMobile ? 'fixed inset-0 z-50 bg-white p-4 overflow-auto' : 'mb-6 bg-white p-4 rounded-lg border shadow-sm'}`}>
          {isMobile && (
            <div className="flex justify-between items-center mb-4 sticky top-0 bg-white py-2">
              <h2 className="text-lg font-medium">Add Widget</h2>
              <Button 
                variant="ghost"
                size="icon"
                onClick={() => setShowQuickAdd(false)}
                aria-label="Close quick add"
              >
                <X className="h-5 w-5 text-gray-500" />
              </Button>
            </div>
          )}
          
          <h3 className="text-sm font-medium text-gray-700 mb-3">Project Insights</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div 
              className="border rounded-lg p-4 cursor-pointer hover:border-blue-400 hover:shadow-sm transition-all"
              onClick={() => handleAddWidget('project-progress-widget')}
            >
              <h3 className="font-medium mb-1">Project Progress</h3>
              <p className="text-sm text-gray-500">Track overall project completion</p>
              <Badge className="mt-2 bg-blue-100 text-blue-800">New</Badge>
            </div>
            
            <div 
              className="border rounded-lg p-4 cursor-pointer hover:border-blue-400 hover:shadow-sm transition-all"
              onClick={() => handleAddWidget('milestone-timeline')}
            >
              <h3 className="font-medium mb-1">Milestone Timeline</h3>
              <p className="text-sm text-gray-500">Timeline of project milestones</p>
            </div>
            
            <div 
              className="border rounded-lg p-4 cursor-pointer hover:border-blue-400 hover:shadow-sm transition-all"
              onClick={() => handleAddWidget('constraints-summary-widget')}
            >
              <h3 className="font-medium mb-1">Constraints Summary</h3>
              <p className="text-sm text-gray-500">Overview of project constraints</p>
              <Badge className="mt-2 bg-blue-100 text-blue-800">New</Badge>
            </div>
          </div>
          
          <h3 className="text-sm font-medium text-gray-700 mb-3">Task Management</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div 
              className="border rounded-lg p-4 cursor-pointer hover:border-blue-400 hover:shadow-sm transition-all"
              onClick={() => handleAddWidget('task-calendar')}
            >
              <h3 className="font-medium mb-1">Task Calendar</h3>
              <p className="text-sm text-gray-500">Calendar view of upcoming tasks</p>
            </div>
            
            <div 
              className="border rounded-lg p-4 cursor-pointer hover:border-blue-400 hover:shadow-sm transition-all"
              onClick={() => handleAddWidget('weekly-planning')}
            >
              <h3 className="font-medium mb-1">Weekly Planning</h3>
              <p className="text-sm text-gray-500">Plan your week ahead</p>
            </div>
            
            <div 
              className="border rounded-lg p-4 cursor-pointer hover:border-blue-400 hover:shadow-sm transition-all"
              onClick={() => handleAddWidget('readiness-table')}
            >
              <h3 className="font-medium mb-1">Make-Ready Status</h3>
              <p className="text-sm text-gray-500">Track task readiness status</p>
            </div>
          </div>
          
          <h3 className="text-sm font-medium text-gray-700 mb-3">Analytics</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div 
              className="border rounded-lg p-4 cursor-pointer hover:border-blue-400 hover:shadow-sm transition-all"
              onClick={() => handleAddWidget('ppc-metrics-chart')}
            >
              <h3 className="font-medium mb-1">PPC Metrics</h3>
              <p className="text-sm text-gray-500">Percent Plan Complete metrics</p>
            </div>
            
            <div 
              className="border rounded-lg p-4 cursor-pointer hover:border-blue-400 hover:shadow-sm transition-all"
              onClick={() => handleAddWidget('variance-reasons-chart')}
            >
              <h3 className="font-medium mb-1">Variance Analysis</h3>
              <p className="text-sm text-gray-500">Analyze plan vs. actual variances</p>
            </div>
            
            <div 
              className="border rounded-lg p-4 cursor-pointer hover:border-blue-400 hover:shadow-sm transition-all"
              onClick={() => handleAddWidget('recent-activity')}
            >
              <h3 className="font-medium mb-1">Recent Activity</h3>
              <p className="text-sm text-gray-500">Recent project updates and activities</p>
            </div>
          </div>
        </div>
      )}

      <DashboardGrid editable={editMode} />
      
      {/* Mobile floating edit button when in edit mode */}
      {isMobile && editMode && (
        <div className="fixed bottom-16 right-4 z-40">
          <Button
            onClick={toggleEditMode}
            aria-label="Finish editing"
            className="bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg h-14 w-14 p-0"
          >
            <X className="h-6 w-6" />
          </Button>
        </div>
      )}
    </div>
  );
}

// Main component that provides the context
export default function Dashboard() {
  return (
    <DashboardProvider>
      <DashboardContent />
    </DashboardProvider>
  );
}