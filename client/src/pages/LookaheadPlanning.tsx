import { useState, useEffect } from 'react';
import { useParams, Link } from 'wouter';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { format, formatDate, formatDateWithMonth } from '@/utils/dateFormatters';
import { useToast } from '@/hooks/use-toast';
import { addDays, addWeeks, startOfWeek, endOfWeek, startOfDay, isSameDay, isWithinInterval, parseISO } from 'date-fns';
import { enGB } from 'date-fns/locale';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

// UI Components
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

// Icons
import {
  CalendarIcon,
  Plus,
  ChevronLeft,
  ChevronRight,
  Check,
  Clock,
  X,
  AlertTriangle,
  Pencil,
  Trash2,
  MoveRight,
  Filter,
  ArrowUpDown,
  Clock3,
  CheckSquare2,
  CalendarCheck,
  Users,
} from 'lucide-react';

// Helper component for date picker
const DatePickerWithRange = ({ value, onChange }: any) => {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" className="w-full justify-start text-left font-normal">
          <CalendarIcon className="mr-2 h-4 w-4" />
          {value?.from ? (
            value.to ? (
              <>
                {formatDate(value.from)} - {formatDate(value.to)}
              </>
            ) : (
              formatDate(value.from)
            )
          ) : (
            <span>Pick a date range</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          initialFocus
          mode="range"
          defaultMonth={value?.from}
          selected={value}
          onSelect={onChange}
          numberOfMonths={2}
          locale={enGB}
        />
      </PopoverContent>
    </Popover>
  );
};

// Status badge component
const ConstraintStatusBadge = ({ status }: { status: string }) => {
  const statusConfig = {
    'not_ready': { label: 'Not Ready', className: 'bg-red-100 text-red-800 hover:bg-red-200' },
    'in_progress': { label: 'In Progress', className: 'bg-amber-100 text-amber-800 hover:bg-amber-200' },
    'ready': { label: 'Ready', className: 'bg-green-100 text-green-800 hover:bg-green-200' },
    'at_risk': { label: 'At Risk', className: 'bg-orange-100 text-orange-800 hover:bg-orange-200' },
  };

  const config = statusConfig[status as keyof typeof statusConfig] || { 
    label: status, 
    className: 'bg-gray-100 text-gray-800 hover:bg-gray-200' 
  };

  return (
    <Badge className={config.className} variant="outline">
      {config.label}
    </Badge>
  );
};

// Constraint form schema - Updated to match database enums
const constraintSchema = z.object({
  description: z.string().min(3, { message: 'Description is required' }),
  type: z.enum(['labor', 'material', 'design', 'permit', 'predecessor', 'access', 'tools', 'environment', 'other']),
  taskId: z.number(),
  status: z.enum(['blocked', 'in_progress', 'resolved']).default('blocked'),
  assignedTo: z.string().nullable().optional(),
  dueDate: z.date().optional(),
  resolution: z.string().nullable().optional(),
});

// Task filter schema
const taskFilterSchema = z.object({
  dateRange: z.object({
    from: z.date().optional(),
    to: z.date().optional(),
  }).optional(),
  status: z.enum(['all', 'ready', 'not_ready', 'at_risk']).default('all'),
  assignee: z.string().optional(),
  trade: z.string().optional(),
});

type ConstraintFormValues = z.infer<typeof constraintSchema>;
type TaskFilterValues = z.infer<typeof taskFilterSchema>;

// Main Lookahead Planning component
export default function LookaheadPlanning() {
  const { projectId } = useParams<{ projectId: string }>();
  const [location, setLocation] = useState<[string, any]>(['', null]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // State management
  const [selectedWeek, setSelectedWeek] = useState<Date>(startOfWeek(new Date(), { locale: enGB }));
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [isAddConstraintDialogOpen, setIsAddConstraintDialogOpen] = useState(false);
  const [isEditConstraintDialogOpen, setIsEditConstraintDialogOpen] = useState(false);
  const [selectedConstraint, setSelectedConstraint] = useState<any>(null);
  const [isDeleteConstraintDialogOpen, setIsDeleteConstraintDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('week-view');
  const [taskCompletionDialogOpen, setTaskCompletionDialogOpen] = useState(false);
  
  // Filter state
  const [showFilters, setShowFilters] = useState(false);
  const [currentFilters, setCurrentFilters] = useState<TaskFilterValues>({
    dateRange: {
      from: startOfWeek(new Date(), { locale: enGB }),
      to: endOfWeek(addWeeks(new Date(), 5), { locale: enGB }),
    },
    status: 'all',
    assignee: undefined,
    trade: undefined,
  });

  // Form for constraint filters
  const filterForm = useForm<TaskFilterValues>({
    resolver: zodResolver(taskFilterSchema),
    defaultValues: currentFilters,
  });

  // Fetch project data
  const { data: project } = useQuery({
    queryKey: ['/api/projects', parseInt(projectId)],
    queryFn: () => apiRequest('GET', `/api/projects/${projectId}`).then(res => res.json()),
    enabled: !!projectId
  });

  // Fetch tasks for the project
  const { data: tasks, isLoading: isLoadingTasks } = useQuery({
    queryKey: ['/api/projects', parseInt(projectId), 'tasks'],
    queryFn: () => apiRequest('GET', `/api/projects/${projectId}/tasks`).then(res => res.json()),
    enabled: !!projectId
  });

  // Fetch constraints for the project
  const { data: constraints, isLoading: isLoadingConstraints } = useQuery({
    queryKey: ['/api/projects', parseInt(projectId), 'constraints'],
    queryFn: () => apiRequest('GET', `/api/projects/${projectId}/constraints`).then(res => res.json()),
    enabled: !!projectId
  });

  // Fetch trades for the project
  const { data: trades } = useQuery({
    queryKey: ['/api/trades'],
    queryFn: () => apiRequest('GET', '/api/trades').then(res => res.json()),
  });

  // Create constraint mutation
  const createConstraintMutation = useMutation({
    mutationFn: (constraint: ConstraintFormValues) => 
      apiRequest('POST', '/api/constraints', constraint)
        .then(res => res.json()),
    onSuccess: () => {
      toast({
        title: "Constraint created",
        description: "The constraint has been successfully created.",
      });
      setIsAddConstraintDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['/api/projects', parseInt(projectId), 'constraints'] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create constraint. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Update constraint mutation
  const updateConstraintMutation = useMutation({
    mutationFn: ({ id, constraint }: { id: number, constraint: Partial<ConstraintFormValues> }) => 
      apiRequest('PUT', `/api/constraints/${id}`, constraint)
        .then(res => res.json()),
    onSuccess: () => {
      toast({
        title: "Constraint updated",
        description: "The constraint has been successfully updated.",
      });
      setIsEditConstraintDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['/api/projects', parseInt(projectId), 'constraints'] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update constraint. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Delete constraint mutation
  const deleteConstraintMutation = useMutation({
    mutationFn: (id: number) => 
      apiRequest('DELETE', `/api/constraints/${id}`)
        .then(res => res.json()),
    onSuccess: () => {
      toast({
        title: "Constraint deleted",
        description: "The constraint has been successfully deleted.",
      });
      setIsDeleteConstraintDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['/api/projects', parseInt(projectId), 'constraints'] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete constraint. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Handle form submission for adding a constraint
  const handleAddConstraint = (values: ConstraintFormValues) => {
    createConstraintMutation.mutate(values);
  };

  // Handle form submission for updating a constraint
  const handleUpdateConstraint = (values: ConstraintFormValues) => {
    if (selectedConstraint) {
      updateConstraintMutation.mutate({
        id: selectedConstraint.id,
        constraint: values
      });
    }
  };

  // Handle form submission for filtering tasks
  const handleFilterSubmit = (values: TaskFilterValues) => {
    setCurrentFilters(values);
    setShowFilters(false);
  };

  // Navigation functions for the week view
  const goToPreviousWeek = () => {
    setSelectedWeek(prev => addDays(prev, -7));
  };

  const goToNextWeek = () => {
    setSelectedWeek(prev => addDays(prev, 7));
  };

  // Calculate weekly ranges for the 6-week lookahead
  const getWeekRanges = () => {
    const ranges = [];
    const startDate = startOfWeek(new Date(), { locale: enGB });
    
    for (let i = 0; i < 6; i++) {
      const weekStart = addWeeks(startDate, i);
      const weekEnd = endOfWeek(weekStart, { locale: enGB });
      ranges.push({
        start: weekStart,
        end: weekEnd,
        label: `Week ${i + 1}: ${formatDateWithMonth(weekStart, true)} - ${formatDateWithMonth(weekEnd, true)}`
      });
    }
    
    return ranges;
  };

  // Filter tasks based on current filters
  const filteredTasks = tasks ? tasks.filter((task: any) => {
    // Default to include if no filters set
    let include = true;
    
    // Filter by date range if specified
    if (currentFilters.dateRange?.from && task.plannedStart) {
      const taskStartDate = new Date(task.plannedStart);
      const filterStartDate = startOfDay(currentFilters.dateRange.from);
      const filterEndDate = currentFilters.dateRange.to 
        ? endOfWeek(currentFilters.dateRange.to, { locale: enGB })
        : addWeeks(filterStartDate, 6);
      
      include = include && isWithinInterval(taskStartDate, {
        start: filterStartDate,
        end: filterEndDate
      });
    }
    
    // Filter by status if not set to 'all'
    if (currentFilters.status !== 'all' && task.status) {
      include = include && (
        (currentFilters.status === 'ready' && task.readinessPercentage >= 100) ||
        (currentFilters.status === 'not_ready' && task.readinessPercentage < 60) ||
        (currentFilters.status === 'at_risk' && task.readinessPercentage >= 60 && task.readinessPercentage < 100)
      );
    }
    
    // Filter by assignee if specified
    if (currentFilters.assignee && task.assignedTo) {
      include = include && task.assignedTo === currentFilters.assignee;
    }
    
    // Filter by trade if specified and not "all_trades"
    if (currentFilters.trade && currentFilters.trade !== "all_trades" && task.tradeId) {
      include = include && task.tradeId.toString() === currentFilters.trade;
    }
    
    return include;
  }) : [];
  
  // Get constraints for a specific task
  const getTaskConstraints = (taskId: number) => {
    return constraints ? constraints.filter((constraint: any) => 
      constraint.taskId === taskId
    ) : [];
  };
  
  // Determine task readiness status
  const getTaskReadinessStatus = (task: any) => {
    if (!task) return 'not_ready';
    
    const percentage = task.readinessPercentage || 0;
    
    if (percentage >= 100) return 'ready';
    if (percentage >= 60) return 'at_risk';
    return 'not_ready';
  };

  // Form setup for adding/editing constraints
  const constraintForm = useForm<ConstraintFormValues>({
    resolver: zodResolver(constraintSchema),
    defaultValues: {
      description: '',
      type: 'labour',
      taskId: parseInt(projectId),
      status: 'in_progress',
      assignedTo: null,
      dueDate: undefined,
      resolution: null
    }
  });

  // Reset form when opening the add constraint dialog
  useEffect(() => {
    if (isAddConstraintDialogOpen && selectedTask) {
      constraintForm.reset({
        description: '',
        type: 'labour',
        taskId: selectedTask.id,
        status: 'in_progress',
        assignedTo: null,
        dueDate: undefined,
        resolution: null
      });
    }
  }, [isAddConstraintDialogOpen, selectedTask, constraintForm]);

  // Set form values when editing a constraint
  useEffect(() => {
    if (isEditConstraintDialogOpen && selectedConstraint) {
      constraintForm.reset({
        description: selectedConstraint.description,
        type: selectedConstraint.type,
        taskId: selectedConstraint.taskId,
        status: selectedConstraint.status,
        assignedTo: selectedConstraint.assignedTo,
        dueDate: selectedConstraint.dueDate ? new Date(selectedConstraint.dueDate) : undefined,
        resolution: selectedConstraint.resolution
      });
    }
  }, [isEditConstraintDialogOpen, selectedConstraint, constraintForm]);

  // Reset filter form when opening filters
  useEffect(() => {
    if (showFilters) {
      filterForm.reset(currentFilters);
    }
  }, [showFilters, currentFilters, filterForm]);

  return (
    <div className="container mx-auto py-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Lookahead Planning</h1>
        <p className="text-muted-foreground">
          Plan and manage constraints for the upcoming 6 weeks
        </p>
      </div>

      <div className="grid gap-6">
        {/* Project info header */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>{project?.name}</CardTitle>
                <CardDescription>{project?.description}</CardDescription>
              </div>
              <div className="flex items-center space-x-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setShowFilters(!showFilters)}
                >
                  <Filter className="mr-2 h-4 w-4" />
                  Filters
                </Button>
                <Link to={`/projects/${projectId}/pull-planning`}>
                  <Button variant="outline" size="sm">
                    <MoveRight className="mr-2 h-4 w-4" />
                    Pull Planning
                  </Button>
                </Link>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Filters section */}
        {showFilters && (
          <Card>
            <CardHeader>
              <CardTitle>Filter Tasks</CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...filterForm}>
                <form onSubmit={filterForm.handleSubmit(handleFilterSubmit)} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={filterForm.control}
                      name="dateRange"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Date Range</FormLabel>
                          <FormControl>
                            <DatePickerWithRange
                              value={field.value}
                              onChange={field.onChange}
                            />
                          </FormControl>
                          <FormDescription>
                            Filter tasks within this date range
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={filterForm.control}
                      name="status"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Task Status</FormLabel>
                          <Select 
                            onValueChange={field.onChange} 
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select status" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="all">All Statuses</SelectItem>
                              <SelectItem value="ready">Ready</SelectItem>
                              <SelectItem value="at_risk">At Risk</SelectItem>
                              <SelectItem value="not_ready">Not Ready</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={filterForm.control}
                      name="trade"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Trade</FormLabel>
                          <Select 
                            onValueChange={field.onChange} 
                            defaultValue={field.value || ""}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select trade" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="all_trades">All Trades</SelectItem>
                              {trades && trades.map((trade: any) => (
                                <SelectItem key={trade.id} value={trade.id.toString()}>
                                  {trade.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Additional filters would go here */}
                  </div>

                  <div className="flex justify-end space-x-2">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setShowFilters(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit">
                      Apply Filters
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        )}

        {/* Main content tabs */}
        <Tabs defaultValue={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="week-view">Week View</TabsTrigger>
            <TabsTrigger value="six-week-lookahead">6-Week Lookahead</TabsTrigger>
          </TabsList>

          {/* Week View Tab */}
          <TabsContent value="week-view" className="mt-4">
            <Card>
              <CardHeader className="pb-2">
                <div className="flex justify-between items-center">
                  <CardTitle>Week of {formatDateWithMonth(selectedWeek)}</CardTitle>
                  <div className="flex items-center space-x-2">
                    <Button variant="outline" size="icon" onClick={goToPreviousWeek}>
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="icon" onClick={goToNextWeek}>
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {isLoadingTasks ? (
                  <div className="text-center py-8">Loading tasks...</div>
                ) : filteredTasks.length > 0 ? (
                  <div className="space-y-4">
                    {filteredTasks.map((task: any) => {
                      const taskConstraints = getTaskConstraints(task.id);
                      const readinessStatus = getTaskReadinessStatus(task);
                      
                      return (
                        <Card key={task.id} className={`overflow-hidden border-l-4 ${
                          readinessStatus === 'ready' 
                            ? 'border-l-green-500'
                            : readinessStatus === 'at_risk'
                              ? 'border-l-orange-500'
                              : 'border-l-red-500'
                        }`}>
                          <CardHeader className="pb-2">
                            <div className="flex justify-between">
                              <div>
                                <CardTitle className="text-lg">{task.name}</CardTitle>
                                <div className="flex items-center space-x-2 text-sm text-muted-foreground mt-1">
                                  <Clock className="h-3.5 w-3.5" />
                                  <span>{formatDate(task.plannedStart)} - {formatDate(task.plannedEnd)}</span>
                                </div>
                              </div>
                              <div className="flex items-center space-x-2">
                                <ConstraintStatusBadge status={readinessStatus} />
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => {
                                    setSelectedTask(task);
                                    setTaskCompletionDialogOpen(true);
                                  }}
                                >
                                  <CheckSquare2 className="mr-2 h-4 w-4" />
                                  Mark Ready
                                </Button>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent className="pb-3">
                            <div className="text-sm mb-3">{task.description}</div>
                            
                            <div className="space-y-3">
                              <div className="flex justify-between items-center">
                                <h4 className="font-medium">Constraints ({taskConstraints.length})</h4>
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => {
                                    setSelectedTask(task);
                                    setIsAddConstraintDialogOpen(true);
                                  }}
                                >
                                  <Plus className="mr-2 h-4 w-4" />
                                  Add Constraint
                                </Button>
                              </div>
                              
                              {taskConstraints.length > 0 ? (
                                <div className="bg-gray-50 rounded-md">
                                  <Table>
                                    <TableHeader>
                                      <TableRow>
                                        <TableHead className="w-[300px]">Description</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Assigned To</TableHead>
                                        <TableHead>Due Date</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                      </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                      {taskConstraints.map((constraint: any) => (
                                        <TableRow key={constraint.id}>
                                          <TableCell className="font-medium">{constraint.description}</TableCell>
                                          <TableCell className="capitalize">{constraint.type}</TableCell>
                                          <TableCell>
                                            <Badge variant={constraint.status === 'resolved' ? 'default' : 'outline'}>
                                              {constraint.status === 'in_progress' ? 'In Progress' :
                                               constraint.status === 'blocked' ? 'Blocked' : 'Resolved'}
                                            </Badge>
                                          </TableCell>
                                          <TableCell>{constraint.assignedTo || 'Unassigned'}</TableCell>
                                          <TableCell>{constraint.dueDate ? formatDate(constraint.dueDate) : 'Not set'}</TableCell>
                                          <TableCell className="text-right">
                                            <div className="flex justify-end space-x-2">
                                              <Button 
                                                variant="ghost" 
                                                size="icon"
                                                onClick={() => {
                                                  setSelectedConstraint(constraint);
                                                  setIsEditConstraintDialogOpen(true);
                                                }}
                                              >
                                                <Pencil className="h-4 w-4" />
                                              </Button>
                                              <Button 
                                                variant="ghost" 
                                                size="icon"
                                                className="text-destructive"
                                                onClick={() => {
                                                  setSelectedConstraint(constraint);
                                                  setIsDeleteConstraintDialogOpen(true);
                                                }}
                                              >
                                                <Trash2 className="h-4 w-4" />
                                              </Button>
                                            </div>
                                          </TableCell>
                                        </TableRow>
                                      ))}
                                    </TableBody>
                                  </Table>
                                </div>
                              ) : (
                                <div className="text-center py-4 text-muted-foreground bg-gray-50 rounded-md">
                                  No constraints identified for this task yet.
                                </div>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-12 text-center">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gray-100 mb-4">
                      <CalendarCheck className="h-6 w-6 text-gray-500" />
                    </div>
                    <h3 className="text-lg font-medium mb-1">No tasks found</h3>
                    <p className="text-muted-foreground mb-4">
                      No tasks match your current filters for this week.
                    </p>
                    <Button 
                      variant="outline" 
                      onClick={() => setShowFilters(true)}
                    >
                      Adjust Filters
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* 6-Week Lookahead Tab */}
          <TabsContent value="six-week-lookahead" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>6-Week Lookahead</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-8">
                  {getWeekRanges().map((weekRange, index) => {
                    // Filter tasks for this specific week
                    const weekTasks = filteredTasks.filter((task: any) => {
                      if (!task.plannedStart) return false;
                      
                      const taskDate = new Date(task.plannedStart);
                      return isWithinInterval(taskDate, {
                        start: weekRange.start,
                        end: weekRange.end
                      });
                    });
                    
                    return (
                      <div key={index} className="space-y-4">
                        <div className="flex items-center space-x-4">
                          <h3 className="text-lg font-semibold">{weekRange.label}</h3>
                          <Separator className="flex-1" />
                          <Badge variant="outline">
                            {weekTasks.length} task{weekTasks.length !== 1 ? 's' : ''}
                          </Badge>
                        </div>
                        
                        {weekTasks.length > 0 ? (
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Task Name</TableHead>
                                <TableHead>Dates</TableHead>
                                <TableHead>Assignee</TableHead>
                                <TableHead>Readiness</TableHead>
                                <TableHead>Constraints</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {weekTasks.map((task: any) => {
                                const taskConstraints = getTaskConstraints(task.id);
                                const readinessStatus = getTaskReadinessStatus(task);
                                
                                return (
                                  <TableRow key={task.id}>
                                    <TableCell className="font-medium">{task.name}</TableCell>
                                    <TableCell>
                                      {task.plannedStart && task.plannedEnd ? 
                                        `${formatDate(task.plannedStart)} - ${formatDate(task.plannedEnd)}` : 
                                        'Dates not set'}
                                    </TableCell>
                                    <TableCell>
                                      {task.assignedTo ? (
                                        <div className="flex items-center">
                                          <Users className="h-4 w-4 mr-2" />
                                          {task.assignedTo}
                                        </div>
                                      ) : 'Unassigned'}
                                    </TableCell>
                                    <TableCell>
                                      <div className="flex items-center space-x-2">
                                        <ConstraintStatusBadge status={readinessStatus} />
                                        <span>{task.readinessPercentage || 0}%</span>
                                      </div>
                                    </TableCell>
                                    <TableCell>
                                      {taskConstraints.length} 
                                      {taskConstraints.filter((c: any) => c.status !== 'resolved').length > 0 && (
                                        <Badge variant="outline" className="ml-2 bg-amber-100 text-amber-800 hover:bg-amber-200">
                                          {taskConstraints.filter((c: any) => c.status !== 'resolved').length} open
                                        </Badge>
                                      )}
                                    </TableCell>
                                    <TableCell className="text-right">
                                      <Button 
                                        variant="outline" 
                                        size="sm"
                                        onClick={() => {
                                          setSelectedTask(task);
                                          setActiveTab('week-view');
                                          setSelectedWeek(weekRange.start);
                                        }}
                                      >
                                        View Details
                                      </Button>
                                    </TableCell>
                                  </TableRow>
                                );
                              })}
                            </TableBody>
                          </Table>
                        ) : (
                          <div className="text-center py-6 bg-gray-50 rounded-md">
                            <p className="text-muted-foreground">No tasks scheduled for this week</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Add Constraint Dialog */}
      <Dialog open={isAddConstraintDialogOpen} onOpenChange={setIsAddConstraintDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add Constraint</DialogTitle>
            <DialogDescription>
              Add a new constraint for {selectedTask?.name}
            </DialogDescription>
          </DialogHeader>
          
          <Form {...constraintForm}>
            <form onSubmit={constraintForm.handleSubmit(handleAddConstraint)} className="space-y-4">
              <FormField
                control={constraintForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Describe the constraint" 
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={constraintForm.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select constraint type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="labour">Labour</SelectItem>
                        <SelectItem value="material">Material</SelectItem>
                        <SelectItem value="design">Design</SelectItem>
                        <SelectItem value="permit">Permit</SelectItem>
                        <SelectItem value="predecessor">Predecessor</SelectItem>
                        <SelectItem value="access">Access</SelectItem>
                        <SelectItem value="tools">Tools</SelectItem>
                        <SelectItem value="environment">Environment</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={constraintForm.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="blocked">Blocked</SelectItem>
                        <SelectItem value="resolved">Resolved</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={constraintForm.control}
                name="assignedTo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Assigned To</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Enter assignee name" 
                        {...field}
                        value={field.value || ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={constraintForm.control}
                name="dueDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Due Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={
                              "pl-3 text-left font-normal w-full"
                            }
                          >
                            {field.value ? (
                              formatDate(field.value)
                            ) : (
                              <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          initialFocus
                          locale={enGB}
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {constraintForm.watch('status') === 'resolved' && (
                <FormField
                  control={constraintForm.control}
                  name="resolution"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Resolution</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe how the constraint was resolved" 
                          className="resize-none"
                          {...field}
                          value={field.value || ''}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <DialogFooter>
                <Button 
                  variant="outline" 
                  type="button" 
                  onClick={() => setIsAddConstraintDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={createConstraintMutation.isPending}>
                  {createConstraintMutation.isPending ? "Adding..." : "Add Constraint"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Edit Constraint Dialog */}
      <Dialog open={isEditConstraintDialogOpen} onOpenChange={setIsEditConstraintDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Constraint</DialogTitle>
            <DialogDescription>
              Update the constraint details
            </DialogDescription>
          </DialogHeader>
          
          <Form {...constraintForm}>
            <form onSubmit={constraintForm.handleSubmit(handleUpdateConstraint)} className="space-y-4">
              <FormField
                control={constraintForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Describe the constraint" 
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={constraintForm.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select constraint type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="labour">Labour</SelectItem>
                        <SelectItem value="material">Material</SelectItem>
                        <SelectItem value="design">Design</SelectItem>
                        <SelectItem value="permit">Permit</SelectItem>
                        <SelectItem value="predecessor">Predecessor</SelectItem>
                        <SelectItem value="access">Access</SelectItem>
                        <SelectItem value="tools">Tools</SelectItem>
                        <SelectItem value="environment">Environment</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={constraintForm.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="blocked">Blocked</SelectItem>
                        <SelectItem value="resolved">Resolved</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={constraintForm.control}
                name="assignedTo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Assigned To</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Enter assignee name" 
                        {...field}
                        value={field.value || ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={constraintForm.control}
                name="dueDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Due Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={
                              "pl-3 text-left font-normal w-full"
                            }
                          >
                            {field.value ? (
                              formatDate(field.value)
                            ) : (
                              <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          initialFocus
                          locale={enGB}
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {constraintForm.watch('status') === 'resolved' && (
                <FormField
                  control={constraintForm.control}
                  name="resolution"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Resolution</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe how the constraint was resolved" 
                          className="resize-none"
                          {...field}
                          value={field.value || ''}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <DialogFooter>
                <Button 
                  variant="outline" 
                  type="button" 
                  onClick={() => setIsEditConstraintDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={updateConstraintMutation.isPending}>
                  {updateConstraintMutation.isPending ? "Updating..." : "Update Constraint"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Delete Constraint Confirmation Dialog */}
      <AlertDialog 
        open={isDeleteConstraintDialogOpen} 
        onOpenChange={setIsDeleteConstraintDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Constraint</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this constraint? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (selectedConstraint) {
                  deleteConstraintMutation.mutate(selectedConstraint.id);
                }
              }}
              className="bg-red-600 hover:bg-red-700"
            >
              {deleteConstraintMutation.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Task Completion Dialog */}
      <Dialog open={taskCompletionDialogOpen} onOpenChange={setTaskCompletionDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Mark Task as Ready</DialogTitle>
            <DialogDescription>
              Confirm all constraints have been resolved for this task.
            </DialogDescription>
          </DialogHeader>

          {selectedTask && (
            <div className="py-4">
              <div className="mb-4">
                <h3 className="font-medium">{selectedTask.name}</h3>
                <p className="text-muted-foreground text-sm">{formatDate(selectedTask.plannedStart)} - {formatDate(selectedTask.plannedEnd)}</p>
              </div>

              <div className="space-y-4">
                <div className="rounded-md border p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Check className="h-5 w-5 text-green-500" />
                      <span className="font-medium">Mark all constraints as resolved</span>
                    </div>
                    <Badge variant="outline" className="bg-green-100 text-green-800">
                      Ready
                    </Badge>
                  </div>
                </div>

                {getTaskConstraints(selectedTask.id).filter((c: any) => c.status !== 'resolved').length > 0 && (
                  <div className="rounded-md border border-amber-200 bg-amber-50 p-4">
                    <div className="flex space-x-3">
                      <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-amber-800">Warning</p>
                        <p className="text-sm text-amber-700 mt-1">
                          This task has {getTaskConstraints(selectedTask.id).filter((c: any) => c.status !== 'resolved').length} unresolved constraints. Make sure all constraints are addressed before marking the task as ready.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setTaskCompletionDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                // Logic to mark all constraints as resolved
                const taskConstraints = getTaskConstraints(selectedTask.id);
                
                // For demo purposes, just show a success toast
                toast({
                  title: "Task marked as ready",
                  description: "All constraints have been resolved for this task.",
                  variant: "default",
                });
                
                setTaskCompletionDialogOpen(false);
              }}
            >
              Mark as Ready
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}