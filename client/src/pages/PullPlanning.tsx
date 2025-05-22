import { useState, useEffect, useRef, ChangeEvent } from 'react';
import { useParams, useLocation, Link } from 'wouter';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { addDays, differenceInDays, parse, getDay } from 'date-fns';
import { format } from '@/utils/dateFormatters';
import * as XLSX from 'xlsx';
import { useToast } from '@/hooks/use-toast';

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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';

// Icons
import {
  Plus,
  CalendarIcon,
  MoveRight,
  MoveLeft,
  ChevronRight,
  ArrowRightLeft,
  Users,
  FileUp,
  Upload,
  Download,
  Check,
  FileCheck,
  Clock,
  Calendar as CalendarIcon2,
  Flag,
  Workflow,
  Undo2,
  FileText,
  RotateCcw,
  X,
  Eye,
  Pencil,
  Trash2,
  Loader2,
  FileEdit,
  CornerDownLeft,
  ArrowDownToLine,
  ArrowUpToLine,
  MoveVertical,
  CalendarDays,
  CalendarX,
} from 'lucide-react';

// Custom DatePicker component
interface DatePickerProps {
  selected: Date;
  onChange: (date: Date) => void;
  minDate?: Date;
}

const DatePicker = ({ selected, onChange, minDate }: DatePickerProps) => {
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant={"outline"}
          className="w-full justify-start text-left font-normal"
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {selected ? format(selected, "dd/MM/yyyy") : <span>Pick a date</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0">
        <Calendar
          mode="single"
          selected={selected}
          onSelect={(date) => {
            if (date) {
              onChange(date);
              setIsOpen(false);
            }
          }}
          disabled={(date) => minDate ? date < minDate : false}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  );
};

// DnD components
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  horizontalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { cn } from '@/lib/utils';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

// Define schemas for form validation
const pullSessionSchema = z.object({
  name: z.string().min(1, "Session name is required"),
  projectId: z.number(),
  targetDate: z.date(),
  startDate: z.date().optional(),
  endDate: z.date().optional(),
  timeHorizon: z.enum(['phase_planning', 'lookahead_6week', 'lookahead_2week', 'weekly_work_plan', 'daily_planning']).default('weekly_work_plan'),
  description: z.string().optional().nullable(),
  milestoneId: z.number().optional().nullable(),
});

const pullTaskSchema = z.object({
  name: z.string().min(1, "Task name is required"),
  sessionId: z.number(),
  duration: z.number().min(1, "Duration must be at least 1 day"),
  responsible: z.string().min(1, "Responsible party is required"),
  status: z.enum(["not_started", "in_progress", "completed", "blocked"]),
  prerequisites: z.array(z.number()).optional(),
  description: z.string().optional().nullable(),
  order: z.number(),
  color: z.string().optional(),
  scheduledStartDate: z.date().optional(),
  scheduledEndDate: z.date().optional(),
  actualStartDate: z.date().optional(),
  actualEndDate: z.date().optional(),
  completionPercentage: z.number().min(0).max(100).default(0),
  ppcStatus: z.enum(["completed", "completed_with_backlog", "ongoing", "incomplete"]).optional(),
  variance: z.number().default(0),
  varianceReason: z.string().optional(),
});

type PullSessionFormValues = z.infer<typeof pullSessionSchema>;
type PullTaskFormValues = z.infer<typeof pullTaskSchema>;

interface PullTask {
  id: number;
  name: string;
  duration: number;
  responsible: string;
  status: string;
  order: number;
  description?: string;
  color?: string;
  sessionId: number;
  prerequisites: number[];
  scheduledStartDate?: Date | string;
  scheduledEndDate?: Date | string;
  actualStartDate?: Date | string;
  actualEndDate?: Date | string;
  completionPercentage?: number;
  ppcStatus?: string;
  variance?: number;
  varianceReason?: string;
}

interface PullSession {
  id: number;
  name: string;
  projectId: number;
  targetDate: string | Date;
  startDate: string | Date;
  endDate: string | Date;
  timeHorizon: string;
  description?: string;
  milestoneId?: number;
  createdAt?: string;
  updatedAt?: string;
  tasks?: PullTask[];
}

// Component to render a task card in the pull planning board
const PullTaskCard = ({ 
  task, 
  onEdit, 
  predecessors, 
  successors,
  isSelected,
  onSelect
}: { 
  task: PullTask; 
  onEdit: (task: PullTask) => void;
  predecessors: PullTask[];
  successors: PullTask[];
  isSelected: boolean;
  onSelect: (task: PullTask) => void;
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 100 : 1,
  };

  const statusColors = {
    not_started: "border-gray-300 bg-gray-50",
    in_progress: "border-blue-300 bg-blue-50",
    completed: "border-green-300 bg-green-50",
    blocked: "border-red-300 bg-red-50",
  };

  const statusLabels = {
    not_started: "Not Started",
    in_progress: "In Progress",
    completed: "Completed",
    blocked: "Blocked",
  };

  const statusBadgeColors = {
    not_started: "bg-gray-100 text-gray-800 border-gray-200",
    in_progress: "bg-blue-100 text-blue-800 border-blue-200",
    completed: "bg-green-100 text-green-800 border-green-200",
    blocked: "bg-red-100 text-red-800 border-red-200",
  };

  // Use the custom color if provided, otherwise use the status colors
  const colorClasses = task.color ? 
    `border-l-[6px] border-l-[${task.color}] bg-white` : 
    `border-l-[6px] ${statusColors[task.status as keyof typeof statusColors] || "border-gray-300 bg-white"}`;

  const completionIndicator = task.completionPercentage ? (
    <div className="mt-2 w-full bg-gray-200 rounded-full h-1.5">
      <div 
        className="bg-blue-600 h-1.5 rounded-full" 
        style={{ width: `${task.completionPercentage}%` }}
      ></div>
    </div>
  ) : null;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`p-4 rounded-md shadow-sm mb-3 cursor-grab active:cursor-grabbing border ${colorClasses} hover:shadow-md transition-all
        ${isSelected ? 'ring-2 ring-primary shadow-md' : 'hover:border-primary/30'}`}
      onClick={() => onSelect(task)}
      {...attributes}
      {...listeners}
    >
      <div className="flex flex-col space-y-2">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <h4 className="font-medium text-sm mb-1">{task.name}</h4>
            <div className="flex items-center space-x-2">
              <span className={`text-xs px-2 py-0.5 rounded-full border ${statusBadgeColors[task.status as keyof typeof statusBadgeColors]}`}>
                {statusLabels[task.status as keyof typeof statusLabels]}
              </span>
              
              {/* Show variance indicator if exists */}
              {task.variance !== undefined && task.variance !== 0 && (
                <span className={`text-xs px-2 py-0.5 rounded-full ${(task.variance || 0) > 0 ? 'bg-amber-100 text-amber-800 border-amber-200' : 'bg-indigo-100 text-indigo-800 border-indigo-200'}`}>
                  {(task.variance || 0) > 0 ? `+${task.variance}d` : `${task.variance}d`}
                </span>
              )}
            </div>
          </div>
          <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-gray-100" onClick={(e) => {
            e.stopPropagation();
            onEdit(task);
          }}>
            <FileEdit className="h-3.5 w-3.5" />
          </Button>
        </div>
        
        <div className="grid grid-cols-2 gap-2 mt-2">
          <div className="text-xs text-gray-600 flex items-center gap-1 overflow-hidden">
            <Users className="h-3 w-3 flex-shrink-0" />
            <span className="truncate">{task.responsible}</span>
          </div>
          
          <div className="text-xs text-gray-600 flex items-center gap-1 justify-end">
            <Clock className="h-3 w-3 flex-shrink-0" />
            <span>{task.duration} day{task.duration > 1 ? 's' : ''}</span>
          </div>
        </div>
        
        {completionIndicator}
        
        {(predecessors.length > 0 || successors.length > 0) && (
          <div className="mt-2 flex flex-wrap justify-between items-center border-t pt-2 border-gray-100">
            {predecessors.length > 0 && (
              <div className="flex items-center bg-gray-50 px-2 py-1 rounded text-xs">
                <MoveLeft className="h-3 w-3 text-gray-500 mr-1" />
                <span className="text-gray-700">{predecessors.length} {predecessors.length === 1 ? 'prereq' : 'prereqs'}</span>
              </div>
            )}
            
            {successors.length > 0 && (
              <div className="flex items-center bg-gray-50 px-2 py-1 rounded text-xs ml-auto">
                <span className="text-gray-700">{successors.length} {successors.length === 1 ? 'dependent' : 'dependents'}</span>
                <MoveRight className="h-3 w-3 text-gray-500 ml-1" />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// Main Pull Planning component
export default function PullPlanning() {
  const [_, setLocation] = useLocation();
  const { projectId } = useParams<{ projectId: string }>();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // State variables
  const [selectedSession, setSelectedSession] = useState<PullSession | null>(null);
  const [selectedSessionForEdit, setSelectedSessionForEdit] = useState<PullSession | null>(null);
  const [selectedSessionForDelete, setSelectedSessionForDelete] = useState<PullSession | null>(null);
  const [isAddSessionDialogOpen, setIsAddSessionDialogOpen] = useState(false);
  const [isEditSessionDialogOpen, setIsEditSessionDialogOpen] = useState(false);
  const [isDeleteSessionDialogOpen, setIsDeleteSessionDialogOpen] = useState(false);
  const [isAddTaskDialogOpen, setIsAddTaskDialogOpen] = useState(false);
  const [isEditTaskDialogOpen, setIsEditTaskDialogOpen] = useState(false);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [importType, setImportType] = useState<'excel' | 'csv' | 'msproject' | 'p6'>('excel');
  const [importedData, setImportedData] = useState<any[]>([]);
  const [importErrors, setImportErrors] = useState<string[]>([]);
  const [selectedTask, setSelectedTask] = useState<PullTask | null>(null);
  const [taskRelationshipMode, setTaskRelationshipMode] = useState<'view' | 'add'>('view');
  const [activeTab, setActiveTab] = useState('board');
  const [timelineStartDate, setTimelineStartDate] = useState<Date>(new Date());
  const [timelineEndDate, setTimelineEndDate] = useState<Date>(addDays(new Date(), 14));
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Configure sensors for drag and drop
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Fetch project data
  const { data: project } = useQuery({
    queryKey: ['/api/projects', parseInt(projectId)],
    queryFn: () => apiRequest('GET', `/api/projects/${projectId}`).then(res => res.json()),
    enabled: !!projectId
  });

  // Fetch milestones for the project
  const { data: milestones } = useQuery({
    queryKey: ['/api/projects', parseInt(projectId), 'milestones'],
    queryFn: () => apiRequest('GET', `/api/projects/${projectId}/milestones`).then(res => res.json()),
    enabled: !!projectId
  });

  // Fetch pull planning sessions for the project
  const { data: sessions, isLoading: isLoadingSessions } = useQuery({
    queryKey: ['/api/projects', parseInt(projectId), 'pull-sessions'],
    queryFn: () => apiRequest('GET', `/api/projects/${projectId}/pull-sessions`).then(res => res.json()),
    enabled: !!projectId
  });

  // Fetch tasks for the selected session
  const { data: tasks, isLoading: isLoadingTasks } = useQuery({
    queryKey: ['/api/pull-sessions', selectedSession?.id, 'tasks'],
    queryFn: () => apiRequest('GET', `/api/pull-sessions/${selectedSession?.id}/tasks`).then(res => res.json()),
    enabled: !!selectedSession
  });

  // Create a new pull planning session
  const createSessionMutation = useMutation({
    mutationFn: (session: PullSessionFormValues) => 
      apiRequest('POST', '/api/pull-sessions', session),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', parseInt(projectId), 'pull-sessions'] });
      setIsAddSessionDialogOpen(false);
      toast({
        title: "Success",
        description: "Pull planning session created"
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create pull planning session",
        variant: "destructive"
      });
    }
  });
  
  // Update an existing pull planning session
  const updateSessionMutation = useMutation({
    mutationFn: (data: { id: number, session: Partial<PullSessionFormValues> }) => 
      apiRequest('PUT', `/api/pull-sessions/${data.id}`, data.session),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', parseInt(projectId), 'pull-sessions'] });
      setIsEditSessionDialogOpen(false);
      setSelectedSessionForEdit(null);
      toast({
        title: "Success",
        description: "Pull planning session updated"
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update pull planning session",
        variant: "destructive"
      });
    }
  });
  
  // Delete a pull planning session
  const deleteSessionMutation = useMutation({
    mutationFn: (id: number) => 
      apiRequest('DELETE', `/api/pull-sessions/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', parseInt(projectId), 'pull-sessions'] });
      setIsDeleteSessionDialogOpen(false);
      setSelectedSessionForDelete(null);
      
      // If the deleted session was the current selected session, clear the selection
      if (selectedSession && selectedSessionForDelete && selectedSession.id === selectedSessionForDelete.id) {
        setSelectedSession(null);
      }
      
      toast({
        title: "Success",
        description: "Pull planning session deleted"
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete pull planning session",
        variant: "destructive"
      });
    }
  });

  // Create a new task in the pull planning session
  const createTaskMutation = useMutation({
    mutationFn: (task: PullTaskFormValues) => 
      apiRequest('POST', '/api/pull-tasks', task),
    onSuccess: () => {
      if (selectedSession) {
        queryClient.invalidateQueries({ queryKey: ['/api/pull-sessions', selectedSession.id, 'tasks'] });
      }
      setIsAddTaskDialogOpen(false);
      toast({
        title: "Success",
        description: "Task added to pull planning session"
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add task",
        variant: "destructive"
      });
    }
  });

  // Update an existing task
  const updateTaskMutation = useMutation({
    mutationFn: (data: { id: number, task: Partial<PullTaskFormValues> }) => 
      apiRequest('PUT', `/api/pull-tasks/${data.id}`, data.task),
    onSuccess: () => {
      if (selectedSession) {
        queryClient.invalidateQueries({ queryKey: ['/api/pull-sessions', selectedSession.id, 'tasks'] });
      }
      setIsEditTaskDialogOpen(false);
      toast({
        title: "Success",
        description: "Task updated"
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update task",
        variant: "destructive"
      });
    }
  });
  
  // Generate and download a template Excel file for tasks
  const generateTemplateFile = () => {
    try {
      // Create a worksheet with headers
      const headers = [
        "Task Name", "Duration", "Responsible Party", "Status", "Description", "Color"
      ];
      
      // Add some example rows
      const exampleRows = [
        ["Install Roof Trusses", 3, "Carpentry Team", "not_started", "All materials must be on site before starting", "bg-blue-100"],
        ["Lay Underground Plumbing", 2, "Plumbing Contractor", "not_started", "Requires trench inspection before starting", "bg-green-100"],
        ["Erect Concrete Formwork", 4, "Concrete Team", "not_started", "Layout must be approved by engineer", "bg-yellow-100"]
      ];
      
      // Create the worksheet and workbook
      const ws = XLSX.utils.aoa_to_sheet([headers, ...exampleRows]);
      
      // Add column widths for better readability
      const colWidths = [
        { wch: 25 }, // Task Name
        { wch: 10 }, // Duration
        { wch: 20 }, // Responsible Party
        { wch: 15 }, // Status
        { wch: 40 }, // Description
        { wch: 15 }  // Color
      ];
      ws['!cols'] = colWidths;
      
      // Create the workbook
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Pull Planning Tasks");
      
      // Add a sheet with instructions
      const instructionSheet = XLSX.utils.aoa_to_sheet([
        ["Pull Planning Task Import Instructions"],
        [""],
        ["1. Task Name (Required):", "The specific, output-oriented name of the task"],
        ["2. Duration (Required):", "Number of working days needed to complete the task"],
        ["3. Responsible Party (Required):", "The team or individual accountable for completing the task"],
        ["4. Status (Optional):", "Current status - not_started, in_progress, completed, or blocked"],
        ["5. Description (Optional):", "Additional details about the task, any constraints or special requirements"],
        ["6. Color (Optional):", "Color class for visual categorization (e.g., bg-blue-100, bg-green-100)"],
        [""],
        ["Pull Planning Best Practices:"],
        ["- Work backward from the milestone or target date"],
        ["- Focus on handoffs between trades"],
        ["- Clearly define who is responsible for each task"],
        ["- Include any constraints or prerequisites in the description"]
      ]);
      
      // Set column widths for instruction sheet
      instructionSheet['!cols'] = [{ wch: 30 }, { wch: 60 }];
      XLSX.utils.book_append_sheet(wb, instructionSheet, "Instructions");
      
      // Generate the file and trigger download
      const fileName = selectedSession ? 
        `Pull_Planning_Template_${selectedSession.name.replace(/\s+/g, '_')}.xlsx` : 
        "Pull_Planning_Template.xlsx";
      
      XLSX.writeFile(wb, fileName);
      
      toast({
        title: "Success",
        description: "Template file has been downloaded. Update it and import it back when ready."
      });
    } catch (error) {
      console.error("Error generating template:", error);
      toast({
        title: "Error",
        description: "Failed to generate template file",
        variant: "destructive"
      });
    }
  };

  // Reorder tasks mutation
  const reorderTasksMutation = useMutation({
    mutationFn: (tasks: { id: number, order: number }[]) => 
      apiRequest('POST', '/api/pull-tasks/reorder', { tasks }),
    onSuccess: () => {
      if (selectedSession) {
        queryClient.invalidateQueries({ queryKey: ['/api/pull-sessions', selectedSession.id, 'tasks'] });
      }
    },
  });
  
  // Batch create tasks from import
  const batchCreateTasksMutation = useMutation({
    mutationFn: (tasks: PullTaskFormValues[]) => {
      return Promise.all(
        tasks.map(task => 
          apiRequest('POST', '/api/pull-tasks', task)
        )
      );
    },
    onSuccess: () => {
      if (selectedSession) {
        queryClient.invalidateQueries({ queryKey: ['/api/pull-sessions', selectedSession.id, 'tasks'] });
      }
      toast({
        title: "Success",
        description: `${importedData.length} tasks have been imported successfully`,
      });
      setIsImportDialogOpen(false);
      setImportedData([]);
      setImportErrors([]);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to import some tasks. Please check the data and try again.",
        variant: "destructive",
      });
    }
  });
  
  // Delete task mutation
  const deleteTaskMutation = useMutation({
    mutationFn: (id: number) => 
      apiRequest('DELETE', `/api/pull-tasks/${id}`),
    onSuccess: () => {
      if (selectedSession) {
        queryClient.invalidateQueries({ queryKey: ['/api/pull-sessions', selectedSession.id, 'tasks'] });
      }
      toast({
        title: "Success",
        description: "Task deleted successfully"
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete task",
        variant: "destructive"
      });
    }
  });

  // Add prerequisite relationship between tasks
  const addPrerequisiteMutation = useMutation({
    mutationFn: (data: { taskId: number, prerequisiteId: number }) => 
      apiRequest('POST', `/api/task-prerequisites`, { 
        taskId: data.taskId, 
        prerequisiteId: data.prerequisiteId,
        relationshipType: 'Finish-to-Start',
        lagDays: 0
      }),
    onSuccess: () => {
      if (selectedSession) {
        queryClient.invalidateQueries({ queryKey: ['/api/pull-sessions', selectedSession.id, 'tasks'] });
      }
      toast({
        title: "Success",
        description: "Task dependency added"
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add task dependency",
        variant: "destructive"
      });
    }
  });

  // Remove prerequisite relationship between tasks
  const removePrerequisiteMutation = useMutation({
    mutationFn: (data: { taskId: number, prerequisiteId: number }) => 
      apiRequest('DELETE', `/api/task-prerequisites/${data.taskId}/${data.prerequisiteId}`),
    onSuccess: () => {
      if (selectedSession) {
        queryClient.invalidateQueries({ queryKey: ['/api/pull-sessions', selectedSession.id, 'tasks'] });
      }
      toast({
        title: "Success",
        description: "Task dependency removed"
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to remove task dependency",
        variant: "destructive"
      });
    }
  });

  // Forms
  const sessionForm = useForm<PullSessionFormValues>({
    resolver: zodResolver(pullSessionSchema),
    defaultValues: {
      name: '',
      projectId: parseInt(projectId),
      targetDate: new Date(),
      startDate: new Date(),
      endDate: addDays(new Date(), 7),
      timeHorizon: 'weekly_work_plan',
      description: '',
      milestoneId: null
    }
  });

  const taskForm = useForm<PullTaskFormValues>({
    resolver: zodResolver(pullTaskSchema),
    defaultValues: {
      name: '',
      sessionId: selectedSession?.id || 0,
      duration: 1,
      responsible: '',
      status: 'not_started',
      prerequisites: [],
      description: '',
      order: 0,
      color: '',
      scheduledStartDate: undefined,
      scheduledEndDate: undefined,
      actualStartDate: undefined,
      actualEndDate: undefined,
      completionPercentage: 0,
      ppcStatus: undefined,
      variance: 0,
      varianceReason: ''
    }
  });

  // Reset forms when opening dialogs
  useEffect(() => {
    if (isAddSessionDialogOpen) {
      sessionForm.reset({
        name: '',
        projectId: parseInt(projectId),
        targetDate: new Date(),
        startDate: new Date(),
        endDate: addDays(new Date(), 7),
        timeHorizon: 'weekly_work_plan',
        description: '',
        milestoneId: null
      });
    }
  }, [isAddSessionDialogOpen, projectId, sessionForm]);

  useEffect(() => {
    if (isAddTaskDialogOpen && selectedSession) {
      const nextOrder = tasks?.length || 0;
      taskForm.reset({
        name: '',
        sessionId: selectedSession.id,
        duration: 1,
        responsible: '',
        status: 'not_started',
        prerequisites: [],
        description: '',
        order: nextOrder,
        color: '',
        scheduledStartDate: undefined,
        scheduledEndDate: undefined,
        actualStartDate: undefined,
        actualEndDate: undefined,
        completionPercentage: 0,
        ppcStatus: undefined,
        variance: 0,
        varianceReason: ''
      });
    }
  }, [isAddTaskDialogOpen, selectedSession, taskForm, tasks]);

  useEffect(() => {
    if (isEditTaskDialogOpen && selectedTask) {
      taskForm.reset({
        name: selectedTask.name,
        sessionId: selectedTask.sessionId,
        duration: selectedTask.duration,
        responsible: selectedTask.responsible,
        status: selectedTask.status as any,
        prerequisites: selectedTask.prerequisites || [],
        description: selectedTask.description || '',
        order: selectedTask.order,
        color: selectedTask.color || '',
        scheduledStartDate: selectedTask.scheduledStartDate ? new Date(selectedTask.scheduledStartDate) : undefined,
        scheduledEndDate: selectedTask.scheduledEndDate ? new Date(selectedTask.scheduledEndDate) : undefined,
        actualStartDate: selectedTask.actualStartDate ? new Date(selectedTask.actualStartDate) : undefined,
        actualEndDate: selectedTask.actualEndDate ? new Date(selectedTask.actualEndDate) : undefined,
        completionPercentage: selectedTask.completionPercentage || 0,
        ppcStatus: selectedTask.ppcStatus as any,
        variance: selectedTask.variance || 0,
        varianceReason: selectedTask.varianceReason || ''
      });
    }
  }, [isEditTaskDialogOpen, selectedTask, taskForm]);

  // Update session ID in task form when session changes
  useEffect(() => {
    if (selectedSession) {
      taskForm.setValue('sessionId', selectedSession.id);
    }
  }, [selectedSession, taskForm]);
  
  // File type detection for the import wizard
  const detectFileType = (file: File) => {
    const extension = file.name.split('.').pop()?.toLowerCase();
    
    if (extension === 'xlsx' || extension === 'xls') {
      setImportType('excel');
      return 'excel';
    } else if (extension === 'csv') {
      setImportType('csv');
      return 'csv';
    } else if (extension === 'mpp') {
      setImportType('msproject');
      return 'msproject';
    } else if (extension === 'xer' || extension === 'xml') {
      setImportType('p6');
      return 'p6';
    }
    
    // Default to Excel
    setImportType('excel');
    return 'excel';
  };
  
  // Handle file upload for task import
  const handleFileUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    setImportErrors([]);
    
    if (importType === 'excel') {
      // Handle Excel file
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = e.target?.result;
          const workbook = XLSX.read(data, { type: 'binary' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet);
          
          processImportedData(jsonData);
        } catch (error) {
          setImportErrors(['Failed to parse Excel file. Please check the format.']);
        }
      };
      
      reader.onerror = () => {
        setImportErrors(['Error reading file.']);
      };
      
      reader.readAsBinaryString(file);
    } else if (importType === 'csv') {
      // Handle CSV file
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const csvText = e.target?.result as string;
          // Simple CSV parsing - for more complex needs, use a library like papaparse
          const lines = csvText.split('\n');
          const headers = lines[0].split(',').map(h => h.trim());
          
          const jsonData = lines.slice(1).map(line => {
            const values = line.split(',').map(v => v.trim());
            return headers.reduce((obj, header, i) => {
              obj[header] = values[i];
              return obj;
            }, {} as Record<string, string>);
          });
          
          processImportedData(jsonData);
        } catch (error) {
          setImportErrors(['Failed to parse CSV file. Please check the format.']);
        }
      };
      
      reader.onerror = () => {
        setImportErrors(['Error reading file.']);
      };
      
      reader.readAsText(file);
    } else {
      // For MS Project and P6 files, show message that they require server-side processing
      toast({
        title: "File Format",
        description: `${importType.toUpperCase()} files require server-side processing. Only Excel and CSV are supported for direct import.`,
      });
    }
  };
  
  // Process imported data into a format suitable for creating tasks
  const processImportedData = (data: any[]) => {
    if (!data.length) {
      setImportErrors(['No data found in the file.']);
      return;
    }
    
    const errors: string[] = [];
    const processedData = data.map((row, index) => {
      try {
        // Extract and format task fields
        let scheduledStart = undefined;
        let scheduledEnd = undefined;
        
        if (row.scheduledStart || row.start || row.startDate) {
          const startDateVal = row.scheduledStart || row.start || row.startDate;
          try {
            if (typeof startDateVal === 'string') {
              scheduledStart = parse(startDateVal, 'yyyy-MM-dd', new Date());
            } else if (typeof startDateVal === 'number') {
              // Excel date serial number
              scheduledStart = new Date(Math.floor((startDateVal - 25569) * 86400 * 1000));
            }
          } catch (e) {
            errors.push(`Row ${index + 1}: Invalid start date format`);
          }
        }
        
        if (row.scheduledEnd || row.end || row.endDate) {
          const endDateVal = row.scheduledEnd || row.end || row.endDate;
          try {
            if (typeof endDateVal === 'string') {
              scheduledEnd = parse(endDateVal, 'yyyy-MM-dd', new Date());
            } else if (typeof endDateVal === 'number') {
              // Excel date serial number
              scheduledEnd = new Date(Math.floor((endDateVal - 25569) * 86400 * 1000));
            }
          } catch (e) {
            errors.push(`Row ${index + 1}: Invalid end date format`);
          }
        }
        
        // Normalize status field
        let status = row.status ? row.status.toLowerCase() : 'not_started';
        
        // Map common status terms to our system's statuses
        if (['pending', 'waiting', 'new', 'to do', 'todo', 'not started'].includes(status)) {
          status = 'not_started';
        } else if (['progress', 'ongoing', 'in-progress', 'started', 'in progress'].includes(status)) {
          status = 'in_progress';
        } else if (['done', 'complete', 'completed', 'finished'].includes(status)) {
          status = 'completed';
        } else if (['blocked', 'stuck', 'hold', 'on hold'].includes(status)) {
          status = 'blocked';
        }
        
        // Only allow valid status values
        if (!['not_started', 'in_progress', 'completed', 'blocked'].includes(status)) {
          status = 'not_started';
        }
        
        // Normalize duration (assume days if not specified)
        let duration = row.duration ? parseInt(row.duration) : 1;
        if (isNaN(duration) || duration < 1) {
          duration = 1;
          errors.push(`Row ${index + 1}: Invalid duration, defaulting to 1 day`);
        }
        
        return {
          name: row.name || row.taskName || row.title || `Task ${index + 1}`,
          sessionId: selectedSession?.id,
          duration: duration,
          responsible: row.responsible || row.assignedTo || row.owner || '',
          status: status,
          description: row.description || row.notes || '',
          color: row.color || '',
          scheduledStartDate: scheduledStart,
          scheduledEndDate: scheduledEnd,
          order: index * 10, // Give space between tasks for future reordering
        };
      } catch (e) {
        errors.push(`Row ${index + 1}: Processing error`);
        return null;
      }
    }).filter(item => item !== null);
    
    setImportedData(processedData);
    setImportErrors(errors);
    
    if (processedData.length > 0) {
      toast({
        title: "Import Preview Ready",
        description: `Successfully processed ${processedData.length} tasks. ${errors.length > 0 ? `Found ${errors.length} issues.` : ''}`,
      });
    } else {
      toast({
        title: "Import Failed",
        description: "No valid tasks found in the file.",
        variant: "destructive",
      });
    }
  };
  
  // Reset session form when opening edit dialog
  useEffect(() => {
    if (isEditSessionDialogOpen && selectedSessionForEdit) {
      sessionForm.reset({
        name: selectedSessionForEdit.name,
        projectId: selectedSessionForEdit.projectId,
        targetDate: selectedSessionForEdit.targetDate ? new Date(selectedSessionForEdit.targetDate) : new Date(),
        startDate: selectedSessionForEdit.startDate ? new Date(selectedSessionForEdit.startDate) : new Date(),
        endDate: selectedSessionForEdit.endDate ? new Date(selectedSessionForEdit.endDate) : addDays(new Date(), 7),
        timeHorizon: selectedSessionForEdit.timeHorizon || 'weekly_work_plan',
        description: selectedSessionForEdit.description || '',
        milestoneId: selectedSessionForEdit.milestoneId || null
      });
    }
  }, [isEditSessionDialogOpen, selectedSessionForEdit, sessionForm]);

  // Handle session creation
  const handleCreateSession = (data: PullSessionFormValues) => {
    createSessionMutation.mutate(data);
  };
  
  // Handle session update
  const handleUpdateSession = (data: PullSessionFormValues) => {
    if (selectedSessionForEdit) {
      // Ensure timeHorizon is of the correct type
      const updatedData = {
        ...data,
        timeHorizon: data.timeHorizon as "phase_planning" | "lookahead_6week" | "lookahead_2week" | "weekly_work_plan" | "daily_planning"
      };
      
      updateSessionMutation.mutate({
        id: selectedSessionForEdit.id,
        session: updatedData
      });
    }
  };
  
  // Handle session deletion
  const handleDeleteSession = () => {
    if (selectedSessionForDelete) {
      deleteSessionMutation.mutate(selectedSessionForDelete.id);
    }
  };

  // Handle task creation
  const handleCreateTask = (data: PullTaskFormValues) => {
    createTaskMutation.mutate(data);
  };

  // Handle task update
  const handleUpdateTask = (data: PullTaskFormValues) => {
    if (selectedTask) {
      updateTaskMutation.mutate({
        id: selectedTask.id,
        task: data
      });
    }
  };

  // Handle drag end for tasks reordering
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over || active.id === over.id) {
      return;
    }
    
    if (tasks && tasks.length > 0) {
      const oldIndex = tasks.findIndex(task => task.id === active.id);
      const newIndex = tasks.findIndex(task => task.id === over.id);
      
      if (oldIndex !== -1 && newIndex !== -1) {
        const reordered = arrayMove(tasks, oldIndex, newIndex);
        
        // Update orders based on new positions
        const updates = reordered.map((task, index) => ({
          id: task.id,
          order: index
        }));
        
        reorderTasksMutation.mutate(updates);
      }
    }
  };

  // Find task predecessors and successors
  const getTaskPredecessors = (task: PullTask) => {
    if (!tasks) return [];
    return tasks.filter(t => task.prerequisites?.includes(t.id));
  };

  const getTaskSuccessors = (task: PullTask) => {
    if (!tasks) return [];
    return tasks.filter(t => t.prerequisites?.includes(task.id));
  };

  // Auto-calculate task end date based on duration
  const getTaskEndDate = (task: PullTask) => {
    const taskStartDate = new Date(); // This would ideally be calculated based on predecessors
    return addDays(taskStartDate, task.duration - 1);
  };

  // Fetch all projects if no projectId is provided
  const { data: allProjects, isLoading: isLoadingProjects } = useQuery({
    queryKey: ['/api/projects'],
    queryFn: () => apiRequest('GET', '/api/projects').then(res => res.json()),
    enabled: !projectId
  });

  // Handle project selection when no projectId is provided
  const handleProjectSelect = (id: string) => {
    setLocation(`/projects/${id}/pull-planning`);
  };

  if (!projectId) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Select a Project</CardTitle>
            <CardDescription>Please select a project to view or create pull planning sessions</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingProjects ? (
              <div className="text-center py-4">Loading projects...</div>
            ) : allProjects && allProjects.length > 0 ? (
              <div className="space-y-2">
                {allProjects.map((project: any) => (
                  <Card key={project.id} className="cursor-pointer hover:bg-muted/50 transition-colors" 
                        onClick={() => handleProjectSelect(project.id)}>
                    <CardHeader className="p-4">
                      <CardTitle className="text-lg">{project.name}</CardTitle>
                      <CardDescription className="text-sm">{project.description || 'No description'}</CardDescription>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-4">No projects found</div>
            )}
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button variant="outline" onClick={() => setLocation('/projects')}>Manage Projects</Button>
            <Button onClick={() => setLocation('/projects/new')}>Create New Project</Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Pull Planning
          </h1>
          <p className="text-muted-foreground">
            {project ? `Project: ${project.name}` : 'Loading project...'}
          </p>
        </div>
        <Button onClick={() => setIsAddSessionDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" /> New Pull Session
        </Button>
      </div>

      <div className="grid md:grid-cols-4 gap-6">
        {/* Sessions sidebar */}
        <div className="md:col-span-1">
          <Card className="sticky top-4">
            <CardHeader className="flex flex-row items-center justify-between py-4 bg-muted/30">
              <CardTitle className="text-lg font-bold">Pull Sessions</CardTitle>
              <Button 
                variant="default" 
                size="sm" 
                onClick={() => setIsAddSessionDialogOpen(true)}
                className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700"
              >
                <Plus className="h-4 w-4 mr-1" /> New
              </Button>
            </CardHeader>
            <CardContent className="p-3">
              {isLoadingSessions ? (
                <div className="py-6 text-center text-muted-foreground flex items-center justify-center">
                  <div className="animate-spin mr-2">
                    <Loader2 className="h-5 w-5" />
                  </div>
                  Loading...
                </div>
              ) : sessions && sessions.length > 0 ? (
                <div className="space-y-2 pb-2">
                  {sessions.map((session: PullSession) => (
                    <div key={session.id} className="group relative rounded-md overflow-hidden hover:shadow-md transition-all border border-transparent hover:border-primary/20">
                      <Button
                        variant={selectedSession?.id === session.id ? "default" : "ghost"}
                        className={`w-full justify-start h-auto py-3 px-4 min-h-[70px] pr-14 relative ${
                          selectedSession?.id === session.id ? "bg-gradient-to-r from-blue-500 to-indigo-600" : ""
                        }`}
                        onClick={() => setSelectedSession(session)}
                      >
                        <div className="flex flex-col items-start w-full">
                          <span className="font-medium truncate w-full text-left">{session.name}</span>
                          <div className="flex items-center mt-1 w-full text-left text-xs" style={{ 
                            color: selectedSession?.id === session.id ? "rgba(255,255,255,0.9)" : "var(--muted-foreground)" 
                          }}>
                            <CalendarIcon className="h-3 w-3 mr-1 opacity-70" />
                            {session.targetDate ? 
                              `${format(new Date(session.targetDate), 'dd/MM/yyyy')}` : 
                              'No target date'}
                          </div>
                        </div>
                      </Button>
                      <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex space-x-1 opacity-0 group-hover:opacity-100 hover:opacity-100 transition-opacity">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 bg-white/80 hover:bg-white"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedSessionForEdit(session);
                            setIsEditSessionDialogOpen(true);
                          }}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 bg-white/80 hover:bg-white text-red-500 hover:text-red-600"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedSessionForDelete(session);
                            setIsDeleteSessionDialogOpen(true);
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 px-3 text-center rounded-lg border border-dashed border-muted-foreground/20">
                  <FileText className="h-8 w-8 mx-auto mb-2 text-muted-foreground opacity-40" />
                  <p className="text-muted-foreground mb-4">No sessions found.</p>
                  <Button 
                    onClick={() => setIsAddSessionDialogOpen(true)}
                    className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700"
                  >
                    <Plus className="mr-2 h-4 w-4" /> Create Session
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Main content area */}
        <div className="md:col-span-3">
          {selectedSession ? (
            <Card>
              <CardHeader className="pb-2 bg-gradient-to-r from-blue-50 to-indigo-50 border-b">
                <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                  <div>
                    <div className="flex items-start">
                      <Flag className="h-5 w-5 mr-2 text-blue-500 mt-1" />
                      <div>
                        <CardTitle className="text-xl">{selectedSession.name}</CardTitle>
                        <CardDescription className="mt-1">
                          <div className="flex items-center text-sm">
                            <CalendarIcon className="h-4 w-4 mr-1 text-muted-foreground" />
                            Target: {format(new Date(selectedSession.targetDate), 'dd MMM yyyy')}
                            
                            {selectedSession.milestoneId && (
                              <span className="ml-3 flex items-center">
                                <ArrowDownToLine className="h-4 w-4 mr-1 text-blue-500" />
                                Milestone-Driven Pull Plan
                              </span>
                            )}
                          </div>
                        </CardDescription>
                      </div>
                    </div>
                    
                    <div className="mt-3 bg-white p-2 rounded-md border border-blue-100 max-w-md">
                      <h4 className="text-xs font-medium text-blue-700 mb-1">Pull Planning Process</h4>
                      <ol className="text-xs text-muted-foreground space-y-1 pl-5 list-decimal">
                        <li>Set the milestone/target as the end point</li>
                        <li>Work backward to identify required tasks</li>
                        <li>Define task durations and responsible parties</li>
                        <li>Identify constraints and prerequisites</li>
                        <li>Create a realistic sequence of work</li>
                      </ol>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-2">
                    <Button 
                      onClick={() => setIsAddTaskDialogOpen(true)}
                      className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700"
                    >
                      <CornerDownLeft className="mr-2 h-4 w-4" /> Pull Task (Working Backward)
                    </Button>
                    <div className="flex flex-wrap gap-2">
                      <Button 
                        variant="outline" 
                        onClick={() => {
                          setImportedData([]);
                          setImportErrors([]);
                          setIsImportDialogOpen(true);
                        }}
                      >
                        <Upload className="mr-2 h-4 w-4" /> Import Tasks
                      </Button>
                      <Button 
                        variant="outline" 
                        onClick={generateTemplateFile}
                      >
                        <Download className="mr-2 h-4 w-4" /> Download Template
                      </Button>
                    </div>
                  </div>
                </div>
              </CardHeader>
              
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <div className="px-6 pt-3">
                  <TabsList className="grid w-full max-w-[800px] grid-cols-3">
                    <TabsTrigger value="board" className="flex items-center">
                      <MoveVertical className="h-4 w-4 mr-2" /> Pull Planning Board
                    </TabsTrigger>
                    <TabsTrigger value="timeline" className="flex items-center">
                      <ArrowRightLeft className="h-4 w-4 mr-2" /> Timeline View
                    </TabsTrigger>
                    <TabsTrigger value="visualization" className="flex items-center">
                      <Eye className="h-4 w-4 mr-2" /> Advanced Visualization
                    </TabsTrigger>
                  </TabsList>
                </div>

                <CardContent className="pt-4">
                  <TabsContent value="board" className="mt-0">
                    {isLoadingTasks ? (
                      <div className="py-8 text-center text-muted-foreground">Loading tasks...</div>
                    ) : tasks && tasks.length > 0 ? (
                      <div className="relative">
                        {taskRelationshipMode === 'add' && selectedTask && (
                          <div className="absolute inset-0 bg-black/5 z-10 flex items-center justify-center">
                            <Card className="w-96 shadow-lg">
                              <CardHeader>
                                <CardTitle className="text-lg">Add Task Dependencies</CardTitle>
                                <CardDescription>
                                  Select a task to add as a prerequisite for "{selectedTask.name}"
                                </CardDescription>
                              </CardHeader>
                              <CardContent>
                                <div className="space-y-2 max-h-60 overflow-y-auto">
                                  {tasks
                                    .filter(task => task.id !== selectedTask.id)
                                    .map(task => (
                                      <Button
                                        key={task.id}
                                        variant="outline"
                                        className="w-full justify-start text-left h-auto py-3"
                                        onClick={() => {
                                          const alreadyPrerequisite = selectedTask.prerequisites?.includes(task.id);
                                          if (alreadyPrerequisite) {
                                            removePrerequisiteMutation.mutate({
                                              taskId: selectedTask.id,
                                              prerequisiteId: task.id
                                            });
                                          } else {
                                            addPrerequisiteMutation.mutate({
                                              taskId: selectedTask.id,
                                              prerequisiteId: task.id
                                            });
                                          }
                                        }}
                                      >
                                        <div className="flex justify-between items-center w-full">
                                          <span>{task.name}</span>
                                          <Badge variant={selectedTask.prerequisites?.includes(task.id) ? "default" : "outline"}>
                                            {selectedTask.prerequisites?.includes(task.id) ? "Added" : "Not Added"}
                                          </Badge>
                                        </div>
                                      </Button>
                                    ))}
                                </div>
                              </CardContent>
                              <CardFooter className="justify-between">
                                <Button variant="ghost" onClick={() => {
                                  setTaskRelationshipMode('view');
                                  setSelectedTask(null);
                                }}>
                                  Done
                                </Button>
                                <Button variant="outline" onClick={() => {
                                  setTaskRelationshipMode('view');
                                  setSelectedTask(null);
                                }}>
                                  <RotateCcw className="mr-2 h-4 w-4" /> Reset All
                                </Button>
                              </CardFooter>
                            </Card>
                          </div>
                        )}
                        
                        <div className="mb-4 flex items-center space-x-2">
                          <Button 
                            variant={taskRelationshipMode === 'view' ? "default" : "outline"} 
                            size="sm"
                            onClick={() => {
                              setTaskRelationshipMode('view');
                              setSelectedTask(null);
                            }}
                          >
                            <Eye className="mr-2 h-4 w-4" />
                            View Mode
                          </Button>
                          <Button 
                            variant={taskRelationshipMode === 'add' ? "default" : "outline"} 
                            size="sm"
                            onClick={() => {
                              if (selectedTask) {
                                setTaskRelationshipMode(taskRelationshipMode === 'add' ? 'view' : 'add');
                              } else {
                                toast({
                                  title: "No task selected",
                                  description: "Please select a task first to set dependencies",
                                  variant: "default"
                                });
                              }
                            }}
                            disabled={!selectedTask}
                          >
                            <ArrowRightLeft className="mr-2 h-4 w-4" /> 
                            Set Dependencies
                          </Button>
                          
                          {selectedTask && (
                            <div className="ml-auto">
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => {
                                  setIsEditTaskDialogOpen(true);
                                }}
                              >
                                Edit Selected Task
                              </Button>
                            </div>
                          )}
                        </div>
                        
                        <DndContext 
                          sensors={sensors}
                          collisionDetection={closestCenter}
                          onDragEnd={handleDragEnd}
                        >
                          <SortableContext 
                            items={tasks.map(task => task.id)}
                            strategy={horizontalListSortingStrategy}
                          >
                            <div className="grid grid-cols-1 gap-4">
                              {tasks.map(task => (
                                <PullTaskCard
                                  key={task.id}
                                  task={task}
                                  onEdit={() => {
                                    setSelectedTask(task);
                                    setIsEditTaskDialogOpen(true);
                                  }}
                                  predecessors={getTaskPredecessors(task)}
                                  successors={getTaskSuccessors(task)}
                                  isSelected={selectedTask?.id === task.id}
                                  onSelect={(task) => {
                                    setSelectedTask(task);
                                  }}
                                />
                              ))}
                            </div>
                          </SortableContext>
                        </DndContext>
                      </div>
                    ) : (
                      <div className="py-8 text-center">
                        <p className="text-muted-foreground mb-4">No tasks in this pull planning session.</p>
                        <Button onClick={() => setIsAddTaskDialogOpen(true)}>
                          <Plus className="mr-2 h-4 w-4" /> Add First Task
                        </Button>
                      </div>
                    )}
                  </TabsContent>
                  
                  <TabsContent value="timeline" className="mt-0">
                    <div className="py-4">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-medium">Timeline View</h3>
                        <div className="flex items-center space-x-2">
                          <Button variant="outline" size="sm" onClick={() => {
                            // Set timeline start date to project start
                            const today = new Date();
                            const oneWeekLater = addDays(today, 7);
                            // Ensure all tasks fit within the view
                            const maxDuration = tasks ? Math.max(...tasks.map(t => t.duration || 1)) : 7;
                            setTimelineEndDate(addDays(oneWeekLater, maxDuration));
                          }}>
                            <CalendarDays className="h-4 w-4 mr-2" />
                            Default View
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => {
                            if (selectedSession) {
                              // Attempt to position based on session dates
                              setTimelineStartDate(new Date(selectedSession.startDate));
                              setTimelineEndDate(new Date(selectedSession.endDate));
                            }
                          }}>
                            <ArrowRightLeft className="h-4 w-4 mr-2" />
                            Show Full Session
                          </Button>
                        </div>
                      </div>
                      
                      {tasks && tasks.length > 0 ? (
                        <div className="bg-white border rounded-md shadow-sm">
                          <div className="p-4 border-b bg-gray-50">
                            <div className="grid grid-cols-14 gap-0">
                              {Array.from({ length: 14 }).map((_, index) => {
                                const date = addDays(timelineStartDate || new Date(), index);
                                const isWeekend = getDay(date) === 0 || getDay(date) === 6;
                                return (
                                  <div 
                                    key={index} 
                                    className={`text-center text-xs py-1 
                                      ${isWeekend ? 'bg-gray-100 text-gray-500' : 'text-gray-700'}
                                      ${index === 0 ? 'border-l' : ''}
                                      border-r border-gray-200`}
                                  >
                                    <div className="font-medium">{format(date, 'dd')}</div>
                                    <div className="text-[10px] text-gray-500">{format(date, 'MMM')}</div>
                                  </div>
                                );
                              })}
                            </div>
                            <div className="grid grid-cols-14 gap-0 mt-1">
                              {Array.from({ length: 14 }).map((_, index) => {
                                const date = addDays(timelineStartDate || new Date(), index);
                                const isWeekend = getDay(date) === 0 || getDay(date) === 6;
                                return (
                                  <div 
                                    key={index} 
                                    className={`text-center text-[10px] 
                                      ${isWeekend ? 'bg-gray-100 text-gray-500' : 'text-gray-700'}
                                      ${index === 0 ? 'border-l' : ''}
                                      border-r border-gray-200 border-b pb-1`}
                                  >
                                    {format(date, 'EEE')}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                          
                          <div className="p-4 space-y-2 max-h-96 overflow-y-auto">
                            {tasks.map((task, taskIndex) => {
                              // Calculate task position based on scheduled dates if available, otherwise use relative positioning
                              const today = new Date();
                              const startDate = task.scheduledStartDate 
                                ? new Date(task.scheduledStartDate) 
                                : addDays(today, taskIndex);
                              
                              // Calculate days from timeline start
                              const timelineStart = timelineStartDate || today;
                              const daysFromStart = differenceInDays(startDate, timelineStart);
                              const startCol = Math.max(0, daysFromStart);
                              
                              // Ensure task width is at least 1 day
                              const durationDays = Math.max(1, task.duration || 1);
                              const taskWidth = Math.min(14 - startCol, durationDays);
                              
                              // Calculate percentage widths for grid positioning
                              const startPercent = (startCol / 14) * 100;
                              const widthPercent = (taskWidth / 14) * 100;
                              
                              // Status colors
                              const statusColors = {
                                not_started: "bg-gray-100 border-gray-300 hover:bg-gray-200",
                                in_progress: "bg-blue-100 border-blue-300 hover:bg-blue-200",
                                completed: "bg-green-100 border-green-300 hover:bg-green-200",
                                blocked: "bg-red-100 border-red-300 hover:bg-red-200"
                              };
                              
                              // Status text colors
                              const statusTextColors = {
                                not_started: "text-gray-800",
                                in_progress: "text-blue-800",
                                completed: "text-green-800",
                                blocked: "text-red-800"
                              };
                              
                              const colorClass = statusColors[task.status as keyof typeof statusColors] || statusColors.not_started;
                              const textColorClass = statusTextColors[task.status as keyof typeof statusTextColors] || statusTextColors.not_started;
                              
                              return (
                                <div key={task.id} className="relative h-8">
                                  <div
                                    className={`absolute h-7 rounded-md border shadow-sm flex items-center px-2 
                                      ${colorClass} cursor-pointer transition-all duration-200 ${textColorClass}`}
                                    style={{
                                      left: `${startPercent}%`,
                                      width: `${widthPercent}%`,
                                      minWidth: '60px'
                                    }}
                                    onClick={() => {
                                      setSelectedTask(task);
                                      setIsEditTaskDialogOpen(true);
                                    }}
                                  >
                                    <div className="truncate text-sm font-medium flex items-center">
                                      <Clock className="h-3 w-3 mr-1 inline" /> 
                                      <span className="truncate">{task.name}</span>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                          
                          <div className="p-4 border-t bg-gray-50 text-xs text-gray-600">
                            Click on any task bar to edit. Drag timeline to scroll.
                          </div>
                        </div>
                      ) : (
                        <div className="bg-white border rounded-md p-8 text-center text-muted-foreground">
                          <CalendarX className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                          <p className="mb-2">No tasks to display in timeline view</p>
                          <p className="text-xs">Add tasks to visualize them on the timeline</p>
                        </div>
                      )}
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="visualization" className="mt-0">
                    <div className="py-4">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-medium">Advanced Visualization</h3>
                        <div className="flex items-center space-x-2">
                          <Button variant="outline" size="sm" onClick={() => {
                            // Find a task with dependencies to highlight
                            const taskWithDependencies = tasks?.find(t => 
                              (t.prerequisites?.length || 0) > 0 || getTaskSuccessors(t).length > 0
                            );
                            if (taskWithDependencies) {
                              setSelectedTask(taskWithDependencies);
                              setTaskRelationshipMode('view');
                            }
                          }}>
                            <MoveRight className="h-4 w-4 mr-2" />
                            Show Dependencies
                          </Button>
                        </div>
                      </div>
                      
                      {tasks && tasks.length > 0 ? (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                          {/* Network Diagram */}
                          <div className="bg-white border rounded-md p-4 shadow-sm">
                            <h4 className="text-md font-medium mb-3 flex items-center">
                              <FileEdit className="h-4 w-4 mr-2" />
                              Network Diagram
                            </h4>
                            
                            <div className="relative border rounded-md bg-gray-50 p-4" style={{ minHeight: "300px" }}>
                              {/* Simplified network diagram - static representation */}
                              <div className="relative flex flex-wrap gap-4 z-10">
                                {tasks.map(task => {
                                  // Status colors for the nodes
                                  const statusColors = {
                                    not_started: "bg-white",
                                    in_progress: "bg-blue-50",
                                    completed: "bg-green-50",
                                    blocked: "bg-red-50"
                                  };
                                  
                                  // Border colors
                                  const statusBorders = {
                                    not_started: "border-gray-300",
                                    in_progress: "border-blue-300",
                                    completed: "border-green-300",
                                    blocked: "border-red-300"
                                  };
                                  
                                  const nodeColor = statusColors[task.status as keyof typeof statusColors] || statusColors.not_started;
                                  const borderColor = statusBorders[task.status as keyof typeof statusBorders] || statusBorders.not_started;
                                  
                                  return (
                                    <div
                                      id={`node-${task.id}`}
                                      key={task.id}
                                      className={`p-2 rounded-md border-2 ${nodeColor} ${borderColor} shadow-sm cursor-pointer`}
                                      style={{ width: "150px" }}
                                      onClick={() => {
                                        setSelectedTask(task);
                                        setTaskRelationshipMode('view');
                                      }}
                                    >
                                      <div className="text-sm font-medium truncate">{task.name}</div>
                                      <div className="text-xs text-gray-500">
                                        {task.duration} days | {task.responsible}
                                      </div>
                                      <div className="text-xs mt-1">
                                        {task.prerequisites?.length || 0} prerequisites • 
                                        {getTaskSuccessors(task).length} successors
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                            
                            <div className="mt-3 text-xs text-gray-500">
                              Click on a task to see its dependencies. Boxes represent tasks and arrows show dependencies.
                            </div>
                          </div>
                          
                          {/* Task Relationships Panel */}
                          <div className="bg-white border rounded-md p-4 shadow-sm">
                            <h4 className="text-md font-medium mb-3 flex items-center">
                              <MoveVertical className="h-4 w-4 mr-2" />
                              Task Relationships
                            </h4>
                            
                            {selectedTask ? (
                              <div className="space-y-4">
                                <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
                                  <h5 className="font-medium text-blue-800 mb-1">{selectedTask.name}</h5>
                                  <div className="text-xs text-blue-600 mb-2">
                                    {selectedTask.duration} days | Assigned to: {selectedTask.responsible}
                                  </div>
                                  <div className="text-sm">
                                    {selectedTask.description || "No description provided."}
                                  </div>
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  {/* Prerequisites */}
                                  <div className="border rounded-md p-3">
                                    <h6 className="text-sm font-medium mb-2 flex items-center">
                                      <MoveRight className="h-4 w-4 mr-1 text-orange-500" />
                                      Prerequisites (Must finish before this task)
                                    </h6>
                                    
                                    {selectedTask.prerequisites?.length ? (
                                      <div className="space-y-2">
                                        {selectedTask.prerequisites.map(preId => {
                                          const prerequisite = tasks.find(t => t.id === preId);
                                          return prerequisite ? (
                                            <div 
                                              key={preId} 
                                              className="flex items-center p-1 rounded hover:bg-gray-100 cursor-pointer"
                                              onClick={() => {
                                                setSelectedTask(prerequisite);
                                              }}
                                            >
                                              <div className={`w-2 h-2 rounded-full mr-2 
                                                ${prerequisite.status === 'completed' ? 'bg-green-500' : 
                                                  prerequisite.status === 'in_progress' ? 'bg-blue-500' :
                                                  prerequisite.status === 'blocked' ? 'bg-red-500' : 'bg-gray-500'}`}
                                              />
                                              <span className="text-sm">{prerequisite.name}</span>
                                            </div>
                                          ) : null;
                                        })}
                                      </div>
                                    ) : (
                                      <div className="text-sm text-gray-500 italic">
                                        No prerequisites
                                      </div>
                                    )}
                                    
                                    {taskRelationshipMode === 'view' && (
                                      <Button 
                                        variant="outline" 
                                        size="sm" 
                                        className="mt-2 w-full"
                                        onClick={() => setTaskRelationshipMode('add')}
                                      >
                                        <Plus className="h-3 w-3 mr-1" />
                                        Add Prerequisites
                                      </Button>
                                    )}
                                    
                                    {taskRelationshipMode === 'add' && (
                                      <div className="mt-2 space-y-2">
                                        <div className="text-xs font-medium text-gray-700">
                                          Select tasks that must be completed before this task:
                                        </div>
                                        
                                        <div className="max-h-40 overflow-y-auto border rounded-md p-1">
                                          {tasks.filter(t => 
                                            t.id !== selectedTask.id && 
                                            !selectedTask.prerequisites?.includes(t.id)
                                          ).map(task => (
                                            <div 
                                              key={task.id}
                                              className="flex items-center p-1 hover:bg-gray-100 cursor-pointer rounded"
                                              onClick={() => {
                                                addPrerequisiteMutation.mutate({
                                                  taskId: selectedTask.id,
                                                  prerequisiteId: task.id
                                                });
                                              }}
                                            >
                                              <Plus className="h-3 w-3 mr-1 text-green-500" />
                                              <span className="text-sm">{task.name}</span>
                                            </div>
                                          ))}
                                        </div>
                                        
                                        <Button 
                                          variant="ghost" 
                                          size="sm"
                                          onClick={() => setTaskRelationshipMode('view')}
                                        >
                                          Cancel
                                        </Button>
                                      </div>
                                    )}
                                  </div>
                                  
                                  {/* Successors */}
                                  <div className="border rounded-md p-3">
                                    <h6 className="text-sm font-medium mb-2 flex items-center">
                                      <MoveLeft className="h-4 w-4 mr-1 text-blue-500" />
                                      Successors (Can't start until this task finishes)
                                    </h6>
                                    
                                    {getTaskSuccessors(selectedTask).length ? (
                                      <div className="space-y-2">
                                        {getTaskSuccessors(selectedTask).map(successor => (
                                          <div 
                                            key={successor.id} 
                                            className="flex items-center p-1 rounded hover:bg-gray-100 cursor-pointer"
                                            onClick={() => {
                                              setSelectedTask(successor);
                                            }}
                                          >
                                            <div className={`w-2 h-2 rounded-full mr-2 
                                              ${successor.status === 'completed' ? 'bg-green-500' : 
                                                successor.status === 'in_progress' ? 'bg-blue-500' :
                                                successor.status === 'blocked' ? 'bg-red-500' : 'bg-gray-500'}`}
                                            />
                                            <span className="text-sm">{successor.name}</span>
                                          </div>
                                        ))}
                                      </div>
                                    ) : (
                                      <div className="text-sm text-gray-500 italic">
                                        No successors
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="text-center py-8 text-muted-foreground border rounded-md">
                                <MoveVertical className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                                <p>Select a task to view its relationships</p>
                                <p className="text-xs mt-1">Click on any task in the network diagram</p>
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-8 text-muted-foreground border rounded-md p-8">
                          <MoveVertical className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                          <p className="mb-2">No tasks to visualize</p>
                          <p className="text-xs">Add tasks to see their relationships and dependencies</p>
                        </div>
                      )}
                    </div>
                  </TabsContent>
                </CardContent>
              </Tabs>
            </Card>
          ) : (
            <Card>
              <CardContent className="py-12">
                <div className="text-center">
                  <h3 className="text-lg font-medium mb-2">No Session Selected</h3>
                  <p className="text-muted-foreground mb-6">
                    Select a session from the sidebar or create a new one to start pull planning.
                  </p>
                  <Button onClick={() => setIsAddSessionDialogOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" /> New Pull Session
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Create Session Dialog */}
      <Dialog open={isAddSessionDialogOpen} onOpenChange={setIsAddSessionDialogOpen}>
        <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
          <DialogHeader className="flex justify-between items-start">
            <div>
              <DialogTitle>Create New Pull Planning Session</DialogTitle>
              <DialogDescription>
                Create a new pull planning session for collaborative task sequence planning.
              </DialogDescription>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setIsAddSessionDialogOpen(false)}>
              <X className="h-4 w-4" />
            </Button>
          </DialogHeader>
          
          <div className="bg-blue-50 p-4 rounded-md border-l-4 border-blue-400 mb-5">
            <h4 className="text-sm font-medium text-blue-700 flex items-center mb-2">
              <CalendarIcon className="mr-2 h-4 w-4" /> 
              Pull Planning Session Best Practices
            </h4>
            <ul className="text-xs text-blue-700 space-y-1.5 pl-5 list-disc">
              <li><span className="font-medium">Use milestones</span> as anchors for your pull planning sessions</li>
              <li><span className="font-medium">Define clear time horizons</span> to maintain focus on the right level of detail</li>
              <li><span className="font-medium">Schedule dedicated sessions</span> with all relevant trade partners present</li>
              <li><span className="font-medium">Document constraints</span> identified during the session for follow-up</li>
            </ul>
          </div>
          
          <Form {...sessionForm}>
            <form onSubmit={sessionForm.handleSubmit(handleCreateSession)} className="space-y-4">
              <FormField
                control={sessionForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Session Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Session name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={sessionForm.control}
                name="targetDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Target Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "PPP")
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
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={sessionForm.control}
                name="milestoneId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Related Milestone (Optional)</FormLabel>
                    <Select
                      onValueChange={(value) => {
                        if (value === "none") {
                          field.onChange(undefined);
                        } else {
                          field.onChange(parseInt(value));
                        }
                      }}
                      value={field.value?.toString() || "none"}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a milestone" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        {milestones && milestones.map((milestone: any) => (
                          <SelectItem key={milestone.id} value={milestone.id.toString()}>
                            {milestone.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={sessionForm.control}
                name="timeHorizon"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Planning Horizon</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select planning horizon" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="phase_planning">Phase Planning</SelectItem>
                        <SelectItem value="lookahead_6week">6-Week Lookahead</SelectItem>
                        <SelectItem value="lookahead_2week">2-Week Lookahead</SelectItem>
                        <SelectItem value="weekly_work_plan">Weekly Work Plan</SelectItem>
                        <SelectItem value="daily_planning">Daily Planning</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={sessionForm.control}
                  name="startDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Start Date</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              className={cn(
                                "w-full pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value ? (
                                format(field.value, "PPP")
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
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={sessionForm.control}
                  name="endDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>End Date</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              className={cn(
                                "w-full pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value ? (
                                format(field.value, "PPP")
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
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <FormField
                control={sessionForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Session description"
                        className="resize-none"
                        {...field}
                        value={field.value || ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <DialogFooter>
                <Button type="submit" disabled={createSessionMutation.isPending}>
                  {createSessionMutation.isPending ? "Creating..." : "Create Session"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Add Task Dialog */}
      <Dialog open={isAddTaskDialogOpen} onOpenChange={setIsAddTaskDialogOpen}>
        <DialogContent className="sm:max-w-[650px] max-h-[90vh] overflow-y-auto">
          <DialogHeader className="flex justify-between items-start">
            <div>
              <DialogTitle className="flex items-center text-xl">
                <CornerDownLeft className="mr-2 h-5 w-5 text-blue-500" />
                Pull Task (Working Backward)
              </DialogTitle>
              <DialogDescription className="text-base">
                Define a task that must be completed before reaching the target milestone or deliverable.
              </DialogDescription>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setIsAddTaskDialogOpen(false)}>
              <X className="h-4 w-4" />
            </Button>
          </DialogHeader>
          
          <div className="bg-blue-50 p-4 rounded-md border-l-4 border-blue-400 mb-5">
            <h4 className="text-sm font-medium text-blue-700 flex items-center mb-2">
              <FileCheck className="mr-2 h-4 w-4" /> 
              vPlanner Pull Planning Approach
            </h4>
            <ul className="text-xs text-blue-700 space-y-1.5 pl-5 list-disc">
              <li><span className="font-medium">Work backwards</span> from milestones to ensure tasks align with delivery targets</li>
              <li><span className="font-medium">Focus on handoffs</span> between trades - what needs to be completed before the next trade can begin</li> 
              <li><span className="font-medium">Name tasks clearly</span> with observable outputs (e.g., "Pour concrete slab" not just "Slab")</li>
              <li><span className="font-medium">Define responsibilities</span> with specific accountable teams or individuals</li>
              <li><span className="font-medium">Identify constraints</span> early to remove obstacles before they impact the schedule</li>
            </ul>
          </div>
          
          <Form {...taskForm}>
            <form onSubmit={taskForm.handleSubmit(handleCreateTask)} className="space-y-4">
              <FormField
                control={taskForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-medium">Task Name <span className="text-red-500">*</span></FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Describe a specific, measurable output (e.g., 'Install roof trusses')" 
                        {...field} 
                        className="border-blue-200 focus:border-blue-400"
                      />
                    </FormControl>
                    <FormDescription className="text-xs">
                      Use action verbs and be specific about the deliverable
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={taskForm.control}
                  name="duration"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium">Duration (days) <span className="text-red-500">*</span></FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={1}
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value))}
                          className="border-blue-200 focus:border-blue-400"
                        />
                      </FormControl>
                      <FormDescription className="text-xs">
                        Consider all required resources and potential constraints
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={taskForm.control}
                  name="responsible"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium">Responsible Party <span className="text-red-500">*</span></FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Team or individual accountable for this task" 
                          {...field} 
                          className="border-blue-200 focus:border-blue-400"
                        />
                      </FormControl>
                      <FormDescription className="text-xs">
                        Name the specific person or trade responsible
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={taskForm.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium">Task Status</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger className="border-blue-200 focus:border-blue-400">
                            <SelectValue placeholder="Select current status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="not_started">Not Started</SelectItem>
                          <SelectItem value="in_progress">In Progress</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                          <SelectItem value="blocked">Blocked</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormDescription className="text-xs">
                        Current state of task readiness and execution
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={taskForm.control}
                  name="color"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium">Color Coding (Optional)</FormLabel>
                      <div className="grid grid-cols-6 gap-2 p-2 border rounded-md border-blue-200">
                        {[
                          'bg-gray-100', 'bg-red-100', 'bg-orange-100', 
                          'bg-yellow-100', 'bg-green-100', 'bg-blue-100',
                          'bg-indigo-100', 'bg-purple-100', 'bg-pink-100', 
                          'bg-gray-200', 'bg-red-200', 'bg-green-200'
                        ].map((color) => (
                          <div
                            key={color}
                            className={`w-8 h-8 rounded-full cursor-pointer ${color} ${field.value === color ? 'ring-2 ring-primary ring-offset-2' : 'hover:ring-1 hover:ring-blue-400'}`}
                            onClick={() => field.onChange(color)}
                          ></div>
                        ))}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <FormField
                control={taskForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Task description"
                        className="resize-none"
                        {...field}
                        value={field.value || ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <Separator className="my-4" />
              <h3 className="text-lg font-medium">Scheduling Information</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={taskForm.control}
                  name="scheduledStartDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Scheduled Start</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              className={cn(
                                "w-full pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value ? (
                                format(field.value, "PPP")
                              ) : (
                                <span>Select date</span>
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
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={taskForm.control}
                  name="scheduledEndDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Scheduled End</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              className={cn(
                                "w-full pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value ? (
                                format(field.value, "PPP")
                              ) : (
                                <span>Select date</span>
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
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={taskForm.control}
                  name="actualStartDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Actual Start</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              className={cn(
                                "w-full pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value ? (
                                format(field.value, "PPP")
                              ) : (
                                <span>Select date</span>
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
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={taskForm.control}
                  name="actualEndDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Actual End</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              className={cn(
                                "w-full pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value ? (
                                format(field.value, "PPP")
                              ) : (
                                <span>Select date</span>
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
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <Separator className="my-4" />
              <h3 className="text-lg font-medium">Performance Tracking</h3>
              
              <FormField
                control={taskForm.control}
                name="completionPercentage"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex justify-between">
                      <FormLabel>Completion %</FormLabel>
                      <span className="text-sm text-muted-foreground">{field.value}%</span>
                    </div>
                    <FormControl>
                      <Slider
                        min={0}
                        max={100}
                        step={5}
                        defaultValue={[field.value]}
                        onValueChange={(vals: number[]) => field.onChange(vals[0])}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={taskForm.control}
                name="ppcStatus"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>PPC Status</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select PPC status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="completed_with_backlog">Completed with Backlog</SelectItem>
                        <SelectItem value="ongoing">Ongoing</SelectItem>
                        <SelectItem value="incomplete">Incomplete</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={taskForm.control}
                  name="variance"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Variance (days)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          {...field} 
                          onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={taskForm.control}
                  name="varianceReason"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Variance Reason</FormLabel>
                      <FormControl>
                        <Input placeholder="Reason for variance" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <DialogFooter>
                <Button type="submit" disabled={createTaskMutation.isPending}>
                  {createTaskMutation.isPending ? "Adding..." : "Add Task"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Edit Session Dialog */}
      <Dialog open={isEditSessionDialogOpen} onOpenChange={setIsEditSessionDialogOpen}>
        <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
          <DialogHeader className="flex justify-between items-start">
            <div>
              <DialogTitle>Edit Pull Planning Session</DialogTitle>
              <DialogDescription>
                Update the details of this pull planning session.
              </DialogDescription>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setIsEditSessionDialogOpen(false)}>
              <X className="h-4 w-4" />
            </Button>
          </DialogHeader>
          
          <Form {...sessionForm}>
            <form onSubmit={sessionForm.handleSubmit(handleUpdateSession)} className="space-y-4">
              <FormField
                control={sessionForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Session Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Session name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <input 
                type="hidden" 
                {...sessionForm.register('projectId')} 
                value={parseInt(projectId)} 
              />
              
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  control={sessionForm.control}
                  name="startDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Start Date</FormLabel>
                      <FormControl>
                        <DatePicker
                          selected={field.value}
                          onChange={field.onChange}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={sessionForm.control}
                  name="endDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>End Date</FormLabel>
                      <FormControl>
                        <DatePicker
                          selected={field.value}
                          onChange={field.onChange}
                          minDate={sessionForm.getValues('startDate')}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <FormField
                control={sessionForm.control}
                name="targetDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Target Completion Date</FormLabel>
                    <FormControl>
                      <DatePicker
                        selected={field.value}
                        onChange={field.onChange}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={sessionForm.control}
                name="timeHorizon"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Time Horizon</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select time horizon" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="phase_schedule">Phase Schedule</SelectItem>
                        <SelectItem value="lookahead_6week">6-Week Lookahead</SelectItem>
                        <SelectItem value="lookahead_2week">2-Week Lookahead</SelectItem>
                        <SelectItem value="weekly_work_plan">Weekly Work Plan</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={sessionForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description (Optional)</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Session description" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={sessionForm.control}
                name="milestoneId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Related Milestone (Optional)</FormLabel>
                    <Select
                      onValueChange={(value) => field.onChange(value ? parseInt(value) : null)}
                      value={field.value?.toString() || ""}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a milestone" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="null">None</SelectItem>
                        {milestones?.map((milestone: any) => (
                          <SelectItem key={milestone.id} value={milestone.id.toString()}>
                            {milestone.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <DialogFooter>
                <Button type="submit" disabled={updateSessionMutation.isPending}>
                  {updateSessionMutation.isPending ? "Updating..." : "Update Session"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      {/* Delete Session Confirmation Dialog */}
      <Dialog open={isDeleteSessionDialogOpen} onOpenChange={setIsDeleteSessionDialogOpen}>
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the session "{selectedSessionForDelete?.name}"?
              This will also delete all tasks in this session. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end space-x-2 mt-4">
            <Button variant="outline" onClick={() => setIsDeleteSessionDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleDeleteSession}
              disabled={deleteSessionMutation.isPending}
            >
              {deleteSessionMutation.isPending ? "Deleting..." : "Delete Session"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      
      {/* Edit Task Dialog */}
      <Dialog open={isEditTaskDialogOpen} onOpenChange={setIsEditTaskDialogOpen}>
        <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
          <DialogHeader className="flex justify-between items-start">
            <div>
              <DialogTitle>Edit Task</DialogTitle>
              <DialogDescription>
                Update the details of this task.
              </DialogDescription>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setIsEditTaskDialogOpen(false)}>
              <X className="h-4 w-4" />
            </Button>
          </DialogHeader>
          
          <Form {...taskForm}>
            <form onSubmit={taskForm.handleSubmit(handleUpdateTask)} className="space-y-4">
              <FormField
                control={taskForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Task Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Task name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={taskForm.control}
                  name="duration"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Duration (days)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          min={1} 
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={taskForm.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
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
              </div>
              
              <FormField
                control={taskForm.control}
                name="responsible"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Responsible Party</FormLabel>
                    <FormControl>
                      <Input placeholder="Person or team responsible" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={taskForm.control}
                name="color"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Color (Optional)</FormLabel>
                    <div className="grid grid-cols-6 gap-2">
                      {[
                        'bg-gray-100', 'bg-red-100', 'bg-orange-100', 
                        'bg-yellow-100', 'bg-green-100', 'bg-blue-100',
                        'bg-indigo-100', 'bg-purple-100', 'bg-pink-100', 
                        'bg-gray-200', 'bg-red-200', 'bg-green-200'
                      ].map((color) => (
                        <div
                          key={color}
                          className={`w-8 h-8 rounded-full cursor-pointer ${color} ${field.value === color ? 'ring-2 ring-primary ring-offset-2' : ''}`}
                          onClick={() => field.onChange(color)}
                        ></div>
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={taskForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Task description"
                        className="resize-none"
                        {...field}
                        value={field.value || ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <DialogFooter>
                <Button type="submit" disabled={updateTaskMutation.isPending}>
                  {updateTaskMutation.isPending ? "Updating..." : "Update Task"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      {/* Import Tasks Dialog */}
      <Dialog open={isImportDialogOpen} onOpenChange={setIsImportDialogOpen}>
        <DialogContent className="sm:max-w-[650px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Import Tasks</DialogTitle>
            <DialogDescription>
              Upload an Excel or CSV file to import multiple tasks at once.
            </DialogDescription>
          </DialogHeader>
          
          <Tabs defaultValue="upload" className="mt-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="upload">Upload File</TabsTrigger>
              <TabsTrigger value="preview" disabled={importedData.length === 0}>Preview Data</TabsTrigger>
            </TabsList>
            <TabsContent value="upload" className="py-4">
              <div className="space-y-4">
                <div className="flex flex-col space-y-2">
                  <Label htmlFor="importType">File Type</Label>
                  <Select value={importType} onValueChange={(value) => setImportType(value as any)}>
                    <SelectTrigger id="importType">
                      <SelectValue placeholder="Select file type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="excel">Excel (.xlsx, .xls)</SelectItem>
                      <SelectItem value="csv">CSV (.csv)</SelectItem>
                      <SelectItem value="msproject" disabled>MS Project (.mpp)</SelectItem>
                      <SelectItem value="p6" disabled>Oracle P6 (.xer)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="flex flex-col space-y-2">
                  <Label htmlFor="file">File Upload</Label>
                  <div 
                    className="border-2 border-dashed rounded-md p-8 text-center cursor-pointer hover:bg-accent transition-colors duration-200"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="h-10 w-10 mb-4 mx-auto text-muted-foreground" />
                    <p className="text-sm font-medium mb-1">
                      Click to upload or drag and drop
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {importType === 'excel' && 'Excel (.xlsx, .xls)'}
                      {importType === 'csv' && 'CSV (.csv)'}
                      {importType === 'msproject' && 'MS Project (.mpp)'}
                      {importType === 'p6' && 'Oracle P6 (.xer)'}
                    </p>
                    <input 
                      ref={fileInputRef}
                      type="file" 
                      id="file" 
                      accept={
                        importType === 'excel' ? '.xlsx,.xls' 
                        : importType === 'csv' ? '.csv' 
                        : importType === 'msproject' ? '.mpp' 
                        : '.xer,.xml'
                      }
                      className="hidden"
                      onChange={handleFileUpload}
                    />
                  </div>
                </div>
                
                {importErrors.length > 0 && (
                  <div className="rounded-md bg-destructive/10 p-4 mt-4">
                    <div className="flex items-start">
                      <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-destructive" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="ml-3">
                        <h3 className="text-sm font-medium text-destructive">Import Errors</h3>
                        <div className="mt-2 text-sm text-destructive/80">
                          <ul className="list-disc pl-5 space-y-1">
                            {importErrors.map((error, index) => (
                              <li key={index}>{error}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </TabsContent>
            
            <TabsContent value="preview" className="py-4">
              {importedData.length > 0 ? (
                <div className="space-y-4">
                  <div className="rounded-md bg-muted p-4">
                    <div className="text-sm">
                      <span className="font-medium">Ready to import:</span> {importedData.length} tasks
                    </div>
                  </div>
                  
                  <div className="border rounded-md overflow-x-auto">
                    <table className="min-w-full divide-y divide-border">
                      <thead className="bg-muted">
                        <tr>
                          <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Name</th>
                          <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Responsible</th>
                          <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Duration</th>
                          <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</th>
                        </tr>
                      </thead>
                      <tbody className="bg-card divide-y divide-border">
                        {importedData.slice(0, 10).map((task, index) => (
                          <tr key={index}>
                            <td className="px-4 py-2 whitespace-nowrap text-sm">{task.name}</td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm">{task.responsible || '-'}</td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm">{task.duration} days</td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm">
                              <Badge variant={
                                task.status === 'completed' ? 'secondary' :
                                task.status === 'in_progress' ? 'default' :
                                task.status === 'blocked' ? 'destructive' :
                                'outline'
                              }>
                                {task.status.replace('_', ' ')}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  
                  {importedData.length > 10 && (
                    <div className="text-xs text-muted-foreground text-center">
                      Showing 10 of {importedData.length} tasks
                    </div>
                  )}
                  
                  <div className="mt-4 flex justify-end">
                    <Button 
                      onClick={() => batchCreateTasksMutation.mutate(importedData)} 
                      disabled={batchCreateTasksMutation.isPending}
                    >
                      {batchCreateTasksMutation.isPending ? (
                        <>
                          <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-background" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Importing...
                        </>
                      ) : (
                        <>
                          <Check className="mr-2 h-4 w-4" /> Import All Tasks
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No data imported yet. Upload a file first.
                </div>
              )}
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </div>
  );
}