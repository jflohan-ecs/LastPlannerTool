import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  ChartContainer,
  ChartBars,
  ChartBar,
  ChartHeader,
  ChartTitle,
  ChartValueText,
} from "@/components/ui/chart";
import { AITooltip } from "@/components/ui/ai-tooltip";
import { AITooltipPro } from "@/components/ui/ai-tooltip-pro";
import { type AIContextData } from "@/lib/aiService";
import { SwipeableConstraintCard } from "@/components/constraints/SwipeableConstraintCard";
import { useResponsive, MobileOnly, DesktopOnly } from "@/components/layout/ResponsiveContainer";
import { Badge } from "@/components/ui/badge";

interface Constraint {
  id: number;
  taskId: number;
  description: string;
  type: string;
  status: string;
  assignedTo: string;
  createdAt: string;
  updatedAt: string;
  dueDate: string | null;
  resolution: string | null;
}

interface Task {
  id: number;
  name: string;
}

export default function Constraints() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [constraintTypeFilter, setConstraintTypeFilter] = useState<string | null>(null);
  const [constraintStatusFilter, setConstraintStatusFilter] = useState<string | null>(null);
  const { toast } = useToast();

  const { data: constraints = [], isLoading: isLoadingConstraints } = useQuery({
    queryKey: ['/api/projects/1/constraints'],
  });

  const { data: tasks = [], isLoading: isLoadingTasks } = useQuery({
    queryKey: ['/api/projects/1/tasks'],
  });

  const { data: processTypes = [], isLoading: isLoadingProcessTypes } = useQuery({
    queryKey: ['/api/make-ready-process-types'],
  });

  const createConstraintMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const constraint = {
        taskId: Number(formData.get('taskId')),
        description: formData.get('description'),
        type: formData.get('type'),
        status: formData.get('status'),
        assignedTo: formData.get('assignedTo'),
        dueDate: formData.get('dueDate'),
      };
      
      return apiRequest('POST', '/api/constraints', constraint);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects/1/constraints'] });
      setIsCreateDialogOpen(false);
      toast({
        title: 'Constraint created',
        description: 'The constraint has been successfully created.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to create constraint',
        variant: 'destructive',
      });
    }
  });

  const updateConstraintMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      return apiRequest('PUT', `/api/constraints/${id}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects/1/constraints'] });
      toast({
        title: 'Constraint updated',
        description: 'The constraint status has been successfully updated.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to update constraint',
        variant: 'destructive',
      });
    }
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createConstraintMutation.mutate(formData);
  };

  const handleStatusChange = (constraintId: number, newStatus: string) => {
    updateConstraintMutation.mutate({ id: constraintId, status: newStatus });
  };

  // Filter constraints based on selected filters
  const filteredConstraints = constraints.filter((constraint: Constraint) => {
    if (constraintTypeFilter && constraintTypeFilter !== 'all_types' && constraint.type !== constraintTypeFilter) return false;
    if (constraintStatusFilter && constraintStatusFilter !== 'all_statuses' && constraint.status !== constraintStatusFilter) return false;
    return true;
  });

  // Count constraints by type for chart
  const constraintsByType: Record<string, number> = {};
  constraints.forEach((constraint: Constraint) => {
    constraintsByType[constraint.type] = (constraintsByType[constraint.type] || 0) + 1;
  });

  // Count constraints by status for summary cards
  const blockedCount = constraints.filter((c: Constraint) => c.status === 'blocked').length;
  const inProgressCount = constraints.filter((c: Constraint) => c.status === 'in_progress').length;
  const resolvedCount = constraints.filter((c: Constraint) => c.status === 'resolved').length;

  // Create a color map for constraint types
  const typeColorMap: Record<string, string> = {
    labor: "#4338ca",
    material: "#0891b2",
    design: "#2563eb",
    permit: "#7c3aed",
    predecessor: "#c026d3",
    access: "#db2777",
    tools: "#e11d48",
    environment: "#84cc16",
    other: "#78716c"
  };

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div>
            <h1 className="text-2xl font-bold">Constraint Tracker</h1>
            <p className="text-gray-600">Identify and manage constraints to ensure project flow</p>
          </div>
          <AITooltipPro 
            contextData={{
              context: "Viewing constraints list and analytics",
              pageType: "constraints",
              userAction: "viewing constraints dashboard"
            }}
            iconOnly={true}
          />
        </div>
        <div className="flex items-center gap-2">
          <AITooltip 
            contextKey="constraint-management"
            triggerText="AI Help"
          >
            Get suggestions based on your constraint tracking activities
          </AITooltip>
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            <span className="material-icons mr-2 text-sm">add</span>
            Add Constraint
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card className="bg-red-50 border-red-100">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-red-700">Blocked</p>
                <h3 className="text-2xl font-bold text-red-800">{blockedCount}</h3>
              </div>
              <div className="bg-red-100 p-2 rounded-full">
                <span className="material-icons text-red-600">error</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-amber-50 border-amber-100">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-amber-700">In Progress</p>
                <h3 className="text-2xl font-bold text-amber-800">{inProgressCount}</h3>
              </div>
              <div className="bg-amber-100 p-2 rounded-full">
                <span className="material-icons text-amber-600">pending</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-green-50 border-green-100">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-700">Resolved</p>
                <h3 className="text-2xl font-bold text-green-800">{resolvedCount}</h3>
              </div>
              <div className="bg-green-100 p-2 rounded-full">
                <span className="material-icons text-green-600">check_circle</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Constraint Analysis */}
        <Card className="lg:col-span-1">
          <CardHeader className="pb-2">
            <CardTitle>Constraint Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-sm font-medium">Status Distribution</h3>
                <div className="flex items-center text-xs space-x-4">
                  <div className="flex items-center">
                    <span className="h-3 w-3 rounded-full bg-red-500 mr-1"></span>
                    <span>Blocked</span>
                  </div>
                  <div className="flex items-center">
                    <span className="h-3 w-3 rounded-full bg-amber-500 mr-1"></span>
                    <span>In Progress</span>
                  </div>
                  <div className="flex items-center">
                    <span className="h-3 w-3 rounded-full bg-green-500 mr-1"></span>
                    <span>Resolved</span>
                  </div>
                </div>
              </div>
              
              <div className="h-4 w-full bg-gray-100 rounded-full overflow-hidden">
                <div className="flex h-full">
                  {blockedCount > 0 && (
                    <div 
                      className="bg-red-500 h-full transition-all duration-500 ease-in-out"
                      style={{ width: `${(blockedCount / (blockedCount + inProgressCount + resolvedCount)) * 100}%` }}
                      title={`Blocked: ${blockedCount}`}
                    ></div>
                  )}
                  {inProgressCount > 0 && (
                    <div 
                      className="bg-amber-500 h-full transition-all duration-500 ease-in-out"
                      style={{ width: `${(inProgressCount / (blockedCount + inProgressCount + resolvedCount)) * 100}%` }}
                      title={`In Progress: ${inProgressCount}`}
                    ></div>
                  )}
                  {resolvedCount > 0 && (
                    <div 
                      className="bg-green-500 h-full transition-all duration-500 ease-in-out"
                      style={{ width: `${(resolvedCount / (blockedCount + inProgressCount + resolvedCount)) * 100}%` }}
                      title={`Resolved: ${resolvedCount}`}
                    ></div>
                  )}
                </div>
              </div>
            </div>
            
            <h3 className="text-sm font-medium mb-4">Constraints by Type</h3>
            <ChartContainer 
              className="h-[250px]" 
              config={{
                grid: {
                  strokeDasharray: '5 5',
                  horizontal: true,
                  vertical: false
                },
                barPadding: 0.2,
                marginTop: 10,
                marginRight: 10,
                marginBottom: 30,
                marginLeft: 40
              }}
            >
              <ChartBars>
                {Object.entries(constraintsByType || {}).map(([type, count], index) => (
                  <ChartBar 
                    key={type}
                    value={count} 
                    color={typeColorMap[type] || "#6b7280"}
                    name={type.charAt(0).toUpperCase() + type.slice(1)} 
                    title={`${type.charAt(0).toUpperCase() + type.slice(1)}: ${count}`}
                  >
                    <ChartValueText 
                      className="font-semibold text-sm"
                    >
                      {count}
                    </ChartValueText>
                  </ChartBar>
                ))}
              </ChartBars>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Constraint List */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Constraint List</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2 mb-4">
              <Select 
                value={constraintTypeFilter || ""} 
                onValueChange={(value) => setConstraintTypeFilter(value || null)}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all_types">All Types</SelectItem>
                  {processTypes.map((type: any) => (
                    <SelectItem key={type.id} value={type.name.toLowerCase()}>{type.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select 
                value={constraintStatusFilter || ""} 
                onValueChange={(value) => setConstraintStatusFilter(value || null)}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all_statuses">All Statuses</SelectItem>
                  <SelectItem value="blocked">Blocked</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {isLoadingConstraints ? (
              <div className="text-center py-8">Loading constraints...</div>
            ) : filteredConstraints.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <span className="material-icons text-4xl mb-2">find_in_page</span>
                <p>No constraints found matching your filters</p>
              </div>
            ) : (
              <div className="space-y-4">
                {(() => {
                  const { isMobile } = useResponsive();
                  
                  return filteredConstraints.map((constraint: Constraint) => {
                    const task = tasks.find((t: Task) => t.id === constraint.taskId);
                    const constraintType = processTypes.find((t: any) => t.name.toLowerCase() === constraint.type);
                    
                    // For mobile view - use SwipeableConstraintCard
                    if (isMobile) {
                      return (
                        <SwipeableConstraintCard
                          key={constraint.id}
                          constraint={{
                            id: constraint.id,
                            description: constraint.description,
                            type: constraint.type,
                            status: constraint.status as any,
                            assignedTo: constraint.assignedTo,
                            createdAt: constraint.createdAt,
                            taskName: task?.name,
                            dueDate: constraint.dueDate
                          }}
                          onResolve={(id) => handleStatusChange(id, 'resolved')}
                          onBlock={(id) => handleStatusChange(id, 'blocked')}
                          onViewDetails={(id) => {
                            // TODO: Open constraint details
                            console.log(`View details for constraint ${id}`);
                          }}
                        />
                      );
                    }
                    
                    // For desktop view - use original card design
                    return (
                      <Card key={constraint.id} className="overflow-hidden">
                        <div className={`h-1 ${
                          constraint.status === 'blocked' ? 'bg-red-500' : 
                          constraint.status === 'in_progress' ? 'bg-amber-500' : 
                          'bg-green-500'
                        }`}></div>
                        <CardContent className="p-4">
                          <div className="flex flex-col md:flex-row gap-4 justify-between">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-medium">{constraint.description}</h3>
                                <span 
                                  className="inline-flex items-center text-xs px-2 py-0.5 rounded-full"
                                  style={{
                                    backgroundColor: constraintType?.color ? `${constraintType.color}20` : '#e5e7eb',
                                    color: constraintType?.color || '#6b7280'
                                  }}
                                >
                                  {constraint.type.charAt(0).toUpperCase() + constraint.type.slice(1)}
                                </span>
                              </div>
                              
                              <p className="text-sm text-gray-500">
                                {task ? `Task: ${task.name}` : 'Unknown Task'} • 
                                Assigned to: {constraint.assignedTo} • 
                                Created: {new Date(constraint.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                            
                            <div className="flex items-center gap-2 whitespace-nowrap">
                              <Select 
                                value={constraint.status} 
                                onValueChange={(value) => handleStatusChange(constraint.id, value)}
                              >
                                <SelectTrigger className="w-[130px]">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="blocked">Blocked</SelectItem>
                                  <SelectItem value="in_progress">In Progress</SelectItem>
                                  <SelectItem value="resolved">Resolved</SelectItem>
                                </SelectContent>
                              </Select>
                              
                              <Button variant="ghost" size="icon">
                                <span className="material-icons text-gray-500">more_vert</span>
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  });
                })()}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle>Add New Constraint</DialogTitle>
              <AITooltipPro 
                contextData={{
                  context: "Creating a new constraint",
                  pageType: "constraints",
                  userAction: "adding a new constraint"
                }}
                iconOnly={true}
                position="left"
              />
            </div>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="taskId">Related Task</Label>
                  <AITooltip
                    contextKey="task-association"
                    triggerText="Tips"
                    iconOnly={true}
                  >
                    Assign to the specific task that is blocked by this constraint
                  </AITooltip>
                </div>
                <Select name="taskId" defaultValue="0">
                  <SelectTrigger>
                    <SelectValue placeholder="Select a task" />
                  </SelectTrigger>
                  <SelectContent>
                    {tasks.map((task: Task) => (
                      <SelectItem key={task.id} value={task.id.toString()}>{task.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid gap-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="description">Description</Label>
                  <AITooltip
                    contextKey="constraint-description"
                    triggerText="Tips"
                    iconOnly={true}
                  >
                    Be specific about what is blocking the task and what needs to be done
                  </AITooltip>
                </div>
                <Textarea
                  id="description"
                  name="description"
                  placeholder="Describe the constraint"
                  rows={3}
                  required
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="type">Constraint Type</Label>
                    <AITooltip
                      contextKey="constraint-type"
                      triggerText="Tips"
                      iconOnly={true}
                    >
                      Categorize the constraint to track patterns over time
                    </AITooltip>
                  </div>
                  <Select name="type" defaultValue="material">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {processTypes.map((type: any) => (
                        <SelectItem key={type.id} value={type.name.toLowerCase()}>{type.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="grid gap-2">
                  <Label htmlFor="status">Status</Label>
                  <Select name="status" defaultValue="blocked">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="blocked">Blocked</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="resolved">Resolved</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="assignedTo">Assigned To</Label>
                    <AITooltip
                      contextKey="constraint-assignment"
                      triggerText="Tips"
                      iconOnly={true}
                    >
                      Assign to someone who can actually remove this constraint
                    </AITooltip>
                  </div>
                  <Input
                    id="assignedTo"
                    name="assignedTo"
                    placeholder="Name or team"
                    required
                  />
                </div>
                
                <div className="grid gap-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="dueDate">Due Date</Label>
                    <AITooltip
                      contextKey="constraint-due-date"
                      triggerText="Tips"
                      iconOnly={true}
                    >
                      Set a date before the associated task needs to start
                    </AITooltip>
                  </div>
                  <Input
                    id="dueDate"
                    name="dueDate"
                    type="date"
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createConstraintMutation.isPending}>
                {createConstraintMutation.isPending ? 'Adding...' : 'Add Constraint'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
