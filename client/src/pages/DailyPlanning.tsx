import { useState, useEffect } from 'react';
import { useParams, Link } from 'wouter';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { format, formatDate, formatDateWithMonth } from '@/utils/dateFormatters';
import { useToast } from '@/hooks/use-toast';
import { addDays, isToday, isYesterday, differenceInDays, isAfter, isBefore, parseISO } from 'date-fns';
import { type Toast } from '@/hooks/use-toast';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

// UI Components
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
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
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { Slider } from '@/components/ui/slider';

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
  CheckCircle2,
  XCircle,
  HelpCircle,
  LucideIcon,
  Tractor,
  ClipboardList,
  PlayCircle,
  PauseCircle,
  CheckCircle,
  Timer,
} from 'lucide-react';

// Define schemas for forms
const dailyTaskSchema = z.object({
  taskId: z.number(),
  status: z.enum(['not_started', 'in_progress', 'completed', 'blocked']),
  completionPercentage: z.number().min(0).max(100),
  notes: z.string().optional(),
  varianceReason: z.string().optional(),
});

type DailyTaskFormValues = z.infer<typeof dailyTaskSchema>;

// Status component for visual consistency
interface StatusBadgeProps {
  status: 'not_started' | 'in_progress' | 'completed' | 'blocked';
}

const StatusBadge = ({ status }: StatusBadgeProps) => {
  const statusConfig: Record<string, { label: string, variant: "default" | "secondary" | "destructive" | "outline", icon: LucideIcon }> = {
    'not_started': { 
      label: 'Not Started', 
      variant: 'outline',
      icon: HelpCircle 
    },
    'in_progress': { 
      label: 'In Progress', 
      variant: 'secondary',
      icon: PlayCircle 
    },
    'completed': { 
      label: 'Completed', 
      variant: 'default',
      icon: CheckCircle 
    },
    'blocked': { 
      label: 'Blocked', 
      variant: 'destructive',
      icon: XCircle 
    },
  };

  const config = statusConfig[status];
  
  return (
    <Badge variant={config.variant} className="flex items-center gap-1">
      <config.icon className="h-3 w-3" />
      <span>{config.label}</span>
    </Badge>
  );
};

export default function DailyPlanning() {
  const { projectId } = useParams();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // State
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [isUpdateTaskDialogOpen, setIsUpdateTaskDialogOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('today');
  const [viewMode, setViewMode] = useState<'day' | 'taskList'>('day');

  // Forms
  const taskUpdateForm = useForm<DailyTaskFormValues>({
    resolver: zodResolver(dailyTaskSchema),
    defaultValues: {
      taskId: 0,
      status: 'not_started',
      completionPercentage: 0,
      notes: '',
      varianceReason: '',
    },
  });

  // Queries - Fetch project data
  const { data: project } = useQuery({
    queryKey: ['/api/projects', parseInt(projectId)],
    queryFn: () => apiRequest('GET', `/api/projects/${projectId}`).then(res => res.json()),
    enabled: !!projectId
  });

  // Fetch today's tasks
  const { data: tasks, isLoading: isLoadingTasks } = useQuery({
    queryKey: ['/api/projects', parseInt(projectId), 'commitments', 'date', formatDate(selectedDate)],
    queryFn: () => {
      // In a real implementation, we'd use the date range endpoints
      return apiRequest('GET', `/api/projects/${projectId}/commitments`).then(res => res.json());
    },
    enabled: !!projectId
  });

  // Task update mutation
  const updateTaskStatusMutation = useMutation({
    mutationFn: (values: DailyTaskFormValues) => 
      apiRequest('PUT', `/api/commitments/${values.taskId}`, {
        status: values.status,
        completionPercentage: values.completionPercentage,
        notes: values.notes,
        completed: values.status === 'completed',
      }).then(res => res.json()),
    onSuccess: () => {
      toast({
        title: "Task updated",
        description: "The task status has been updated successfully.",
      });
      setIsUpdateTaskDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['/api/projects', parseInt(projectId), 'commitments'] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update task status. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Variance log mutation
  const createVarianceLogMutation = useMutation({
    mutationFn: (data: { taskId: number, reason: string, description: string }) => 
      apiRequest('POST', '/api/variance-logs', data).then(res => res.json()),
    onSuccess: () => {
      toast({
        title: "Variance recorded",
        description: "The variance has been recorded successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/projects', parseInt(projectId), 'commitments'] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to record variance. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Effects
  useEffect(() => {
    if (isUpdateTaskDialogOpen && selectedTask) {
      taskUpdateForm.reset({
        taskId: selectedTask.id,
        status: selectedTask.status,
        completionPercentage: selectedTask.completionPercentage || 0,
        notes: '',
        varianceReason: '',
      });
    }
  }, [isUpdateTaskDialogOpen, selectedTask, taskUpdateForm]);

  // Date navigation functions
  const goToPreviousDay = () => {
    setSelectedDate(prev => addDays(prev, -1));
  };

  const goToNextDay = () => {
    setSelectedDate(prev => addDays(prev, 1));
  };

  // Task handlers
  const handleTaskClick = (task: any) => {
    setSelectedTask(task);
    setIsUpdateTaskDialogOpen(true);
  };

  const handleTaskUpdate = (data: DailyTaskFormValues) => {
    updateTaskStatusMutation.mutate(data);
    
    // If the task is not completed or blocked but should be, record variance
    const shouldBeCompleted = isToday(selectedDate) || isYesterday(selectedDate);
    if (shouldBeCompleted && data.status !== 'completed' && data.varianceReason) {
      createVarianceLogMutation.mutate({
        taskId: data.taskId,
        reason: data.varianceReason,
        description: data.notes || '',
      });
    }
  };

  // Filter and group tasks
  const getFilteredTasks = () => {
    if (!tasks) return [];
    
    return tasks.filter((task: any) => {
      const committedDate = new Date(task.committedStart);
      
      if (activeTab === 'today') {
        return isToday(committedDate);
      } else if (activeTab === 'tomorrow') {
        return differenceInDays(committedDate, new Date()) === 1;
      } else if (activeTab === 'backlog') {
        return isBefore(committedDate, new Date()) && task.status !== 'completed';
      } else {
        // custom date selected
        return differenceInDays(committedDate, selectedDate) === 0;
      }
    });
  };

  const filteredTasks = getFilteredTasks();
  
  // Group tasks by responsible party
  const tasksByResponsible: Record<string, any[]> = {};
  filteredTasks.forEach((task: any) => {
    const responsible = task.assignedTo || 'Unassigned';
    if (!tasksByResponsible[responsible]) {
      tasksByResponsible[responsible] = [];
    }
    tasksByResponsible[responsible].push(task);
  });

  // Calculate daily completion stats
  const totalTasks = filteredTasks.length;
  const completedTasks = filteredTasks.filter((t: any) => t.status === 'completed').length;
  const inProgressTasks = filteredTasks.filter((t: any) => t.status === 'in_progress').length;
  const blockedTasks = filteredTasks.filter((t: any) => t.status === 'blocked').length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Data for daily PPC chart would go here in a real implementation

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Daily Planning</h1>
          <p className="text-muted-foreground">
            {project ? project.name : 'All Projects'} | Daily Work Management
          </p>
        </div>
        <div className="flex gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-[180px] justify-start">
                <CalendarIcon className="mr-2 h-4 w-4" />
                {formatDateWithMonth(selectedDate)}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => {
                  if (date) {
                    setSelectedDate(date);
                    setActiveTab('custom');
                  }
                }}
                initialFocus
              />
            </PopoverContent>
          </Popover>
          <Button variant="outline" size="icon" onClick={goToPreviousDay}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={goToNextDay}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Tabs for date selection */}
      <Tabs defaultValue={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="today">Today</TabsTrigger>
          <TabsTrigger value="tomorrow">Tomorrow</TabsTrigger>
          <TabsTrigger value="backlog">Backlog</TabsTrigger>
          <TabsTrigger value="custom">Custom Date</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Main Content */}
      <div className="grid grid-cols-12 gap-6">
        {/* Daily Summary Card */}
        <Card className="col-span-12 md:col-span-4">
          <CardHeader>
            <CardTitle>Daily Summary</CardTitle>
            <CardDescription>
              {activeTab === 'today' ? 'Today\'s' : 
               activeTab === 'tomorrow' ? 'Tomorrow\'s' : 
               activeTab === 'backlog' ? 'Backlog' : 
               formatDateWithMonth(selectedDate) + '\'s'} tasks
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <span>Completion Rate</span>
                  <span className="font-medium">{completionRate}%</span>
                </div>
                <Progress value={completionRate} className="h-2" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="border rounded-lg p-3 text-center">
                  <div className="text-2xl font-bold">{totalTasks}</div>
                  <div className="text-xs text-muted-foreground">Total Tasks</div>
                </div>
                <div className="border rounded-lg p-3 text-center bg-green-50">
                  <div className="text-2xl font-bold text-green-600">{completedTasks}</div>
                  <div className="text-xs text-green-700">Completed</div>
                </div>
                <div className="border rounded-lg p-3 text-center bg-blue-50">
                  <div className="text-2xl font-bold text-blue-600">{inProgressTasks}</div>
                  <div className="text-xs text-blue-700">In Progress</div>
                </div>
                <div className="border rounded-lg p-3 text-center bg-red-50">
                  <div className="text-2xl font-bold text-red-600">{blockedTasks}</div>
                  <div className="text-xs text-red-700">Blocked</div>
                </div>
              </div>

              {totalTasks === 0 && (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <ClipboardList className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="font-medium text-lg">No tasks scheduled</h3>
                  <p className="text-muted-foreground">
                    No tasks are scheduled for this day.
                  </p>
                </div>
              )}

              {activeTab === 'today' && (
                <div className="border rounded-lg p-4 bg-amber-50 mt-4">
                  <h3 className="font-medium text-amber-800 flex items-center">
                    <Timer className="h-4 w-4 mr-2" />
                    Daily Standup
                  </h3>
                  <p className="text-sm text-amber-700 mt-1">
                    Schedule your 15-minute standup meeting to discuss task status, challenges, and plans.
                  </p>
                  <Button variant="outline" className="mt-3 w-full text-amber-800 border-amber-300 bg-amber-100 hover:bg-amber-200">
                    Start Standup Meeting
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Tasks List */}
        <div className="col-span-12 md:col-span-8 space-y-6">
          {/* View toggles */}
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">
              Tasks {filteredTasks.length > 0 ? `(${filteredTasks.length})` : ''}
            </h2>
            <div className="flex space-x-2">
              <Button
                variant={viewMode === 'day' ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode('day')}
              >
                <CalendarCheck className="h-4 w-4 mr-2" />
                Daily View
              </Button>
              <Button
                variant={viewMode === 'taskList' ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode('taskList')}
              >
                <ClipboardList className="h-4 w-4 mr-2" />
                Task List
              </Button>
            </div>
          </div>

          {viewMode === 'day' ? (
            <div className="space-y-6">
              {Object.keys(tasksByResponsible).map((responsible) => (
                <Card key={responsible} className="overflow-hidden">
                  <CardHeader className="bg-muted/50 py-3">
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-md flex items-center">
                        <Users className="h-4 w-4 mr-2" />
                        {responsible}
                      </CardTitle>
                      <Badge variant="outline">
                        {tasksByResponsible[responsible].length} tasks
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="divide-y">
                      {tasksByResponsible[responsible].map((task: any) => (
                        <div 
                          key={task.id}
                          className="p-4 hover:bg-muted/50 cursor-pointer transition-colors"
                          onClick={() => handleTaskClick(task)}
                        >
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <h3 className="font-medium">{task.name}</h3>
                              <div className="text-sm text-muted-foreground">
                                {task.description || 'No description'}
                              </div>
                            </div>
                            <StatusBadge status={task.status} />
                          </div>
                          <div className="flex items-center text-sm text-muted-foreground">
                            <Clock className="h-3.5 w-3.5 mr-1" />
                            <span>
                              {task.committedStart && task.committedEnd ? 
                                `${formatDate(task.committedStart)} - ${formatDate(task.committedEnd)}` : 
                                'No dates set'}
                            </span>
                          </div>
                          {task.completionPercentage !== undefined && task.completionPercentage > 0 && (
                            <div className="mt-2">
                              <div className="flex justify-between text-xs mb-1">
                                <span>Progress</span>
                                <span>{task.completionPercentage}%</span>
                              </div>
                              <Progress value={task.completionPercentage} className="h-1.5" />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}

              {Object.keys(tasksByResponsible).length === 0 && (
                <div className="flex flex-col items-center justify-center py-12 text-center border rounded-md">
                  <ClipboardList className="h-16 w-16 text-muted-foreground mb-4" />
                  <h3 className="font-medium text-lg">No tasks for this day</h3>
                  <p className="text-muted-foreground max-w-sm">
                    There are no tasks scheduled for this day. You can view tasks for a different day or create new tasks in the Weekly Commitments page.
                  </p>
                  <div className="mt-4">
                    <Link href="/commitments">
                      <Button>View Weekly Commitments</Button>
                    </Link>
                  </div>
                </div>
              )}
            </div>
          ) : (
            // Task list view with table
            <Card>
              <CardContent className="p-0">
                {filteredTasks.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Task</TableHead>
                        <TableHead>Responsible</TableHead>
                        <TableHead>Dates</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Progress</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredTasks.map((task: any) => (
                        <TableRow key={task.id}>
                          <TableCell>
                            <div className="font-medium">{task.name}</div>
                            <div className="text-sm text-muted-foreground">
                              {task.description ? task.description.substring(0, 50) + (task.description.length > 50 ? '...' : '') : 'No description'}
                            </div>
                          </TableCell>
                          <TableCell>{task.assignedTo || 'Unassigned'}</TableCell>
                          <TableCell>
                            {task.committedStart && task.committedEnd ? 
                              `${formatDate(task.committedStart)} - ${formatDate(task.committedEnd)}` : 
                              'No dates set'}
                          </TableCell>
                          <TableCell>
                            <StatusBadge status={task.status} />
                          </TableCell>
                          <TableCell>
                            <div className="w-24">
                              <Progress value={task.completionPercentage || 0} className="h-2" />
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="icon" onClick={() => handleTaskClick(task)}>
                              <Pencil className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-center px-4">
                    <ClipboardList className="h-16 w-16 text-muted-foreground mb-4" />
                    <h3 className="font-medium text-lg">No tasks for this day</h3>
                    <p className="text-muted-foreground max-w-sm">
                      There are no tasks scheduled for this day. You can view tasks for a different day or create new tasks in the Weekly Commitments page.
                    </p>
                    <div className="mt-4">
                      <Link href="/commitments">
                        <Button>View Weekly Commitments</Button>
                      </Link>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Task Update Dialog */}
      <Dialog open={isUpdateTaskDialogOpen} onOpenChange={setIsUpdateTaskDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Update Task Status</DialogTitle>
            <DialogDescription>
              Update the status and progress of this task. Record any variances if the task is delayed or blocked.
            </DialogDescription>
          </DialogHeader>

          {selectedTask && (
            <Form {...taskUpdateForm}>
              <form onSubmit={taskUpdateForm.handleSubmit(handleTaskUpdate)} className="space-y-4">
                <div className="grid gap-4">
                  <div className="border rounded-md p-3 bg-muted/40">
                    <h3 className="font-medium">{selectedTask.name}</h3>
                    <p className="text-sm text-muted-foreground">{selectedTask.description || 'No description'}</p>
                  </div>

                  <FormField
                    control={taskUpdateForm.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Status</FormLabel>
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
                            <SelectItem value="not_started">Not Started</SelectItem>
                            <SelectItem value="in_progress">In Progress</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                            <SelectItem value="blocked">Blocked</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={taskUpdateForm.control}
                    name="completionPercentage"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Completion Percentage: {field.value}%</FormLabel>
                        <FormControl>
                          <Slider
                            min={0}
                            max={100}
                            step={5}
                            defaultValue={[field.value]}
                            onValueChange={(vals) => field.onChange(vals[0])}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={taskUpdateForm.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Notes</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Add any relevant notes about the task status"
                            className="resize-none"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {(activeTab === 'today' || activeTab === 'backlog') && 
                   (taskUpdateForm.watch('status') === 'blocked' || taskUpdateForm.watch('status') === 'not_started') && (
                    <FormField
                      control={taskUpdateForm.control}
                      name="varianceReason"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Variance Reason</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Explain why this task is delayed or blocked"
                              className="resize-none"
                              {...field}
                            />
                          </FormControl>
                          <FormDescription>
                            Required when a task is not completed on its scheduled day.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                </div>

                <DialogFooter>
                  <Button variant="outline" type="button" onClick={() => setIsUpdateTaskDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">
                    Save Changes
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          )}
        </DialogContent>
      </Dialog>

      {/* Confirm Dialog (not currently used but could be for task deletion) */}
      <AlertDialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                // Handle confirm action here
                setConfirmDialogOpen(false);
              }}
            >
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}