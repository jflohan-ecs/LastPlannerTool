import React, { useState, useEffect, useMemo } from "react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/ui/status-badge";
import { PriorityIndicator } from "@/components/ui/priority-indicator";
import { 
  DndContext, 
  closestCenter, 
  KeyboardSensor, 
  PointerSensor, 
  TouchSensor,
  useSensor, 
  useSensors, 
  DragEndEvent,
  DragStartEvent,
  DragOverEvent,
  DragCancelEvent,
  MeasuringStrategy,
  UniqueIdentifier
} from "@dnd-kit/core";
import { 
  SortableContext, 
  arrayMove, 
  verticalListSortingStrategy, 
  useSortable,
  defaultAnimateLayoutChanges
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useGesture } from "@use-gesture/react";

interface Task {
  id: number;
  name: string;
  description: string | null;
  assignedTo: string | null;
  status: string;
  tradeId: number | null;
  tradeName?: string;
  priority: number;
  readinessPercentage: number;
}

interface SortableTaskItemProps {
  task: Task;
  isActive?: boolean;
  isMobile: boolean;
}

function SortableTaskItem({ task, isActive = false, isMobile }: SortableTaskItemProps) {
  const { 
    attributes, 
    listeners, 
    setNodeRef, 
    transform, 
    transition, 
    isDragging 
  } = useSortable({ 
    id: task.id,
    transition: {
      duration: 150,
      easing: 'cubic-bezier(0.25, 1, 0.5, 1)'
    }
  });
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  // Determine if the task is being viewed on a touch device
  const touchMode = isMobile;

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      {...attributes} 
      className={`
        relative mb-3 ${isDragging ? 'z-10' : ''}
        ${touchMode ? 'touch-manipulation' : ''}
      `}
    >
      <Card className={`
        transition-all duration-200 border-l-4 border-l-primary
        hover:shadow-md 
        ${transform ? 'shadow-lg ring-2 ring-primary/20' : ''}
        ${isActive ? 'shadow-xl scale-[1.02] bg-slate-50' : ''}
        ${touchMode ? 'active:bg-slate-50' : ''}
      `}>
        <CardContent className="py-4">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <div className="flex items-center mb-2">
                <div 
                  className={`
                    flex items-center mr-2 p-1.5 rounded transition-colors
                    ${isActive ? 'bg-slate-200 cursor-grabbing' : 'hover:bg-slate-100 cursor-grab active:cursor-grabbing'}
                    ${touchMode ? 'p-2 touch-manipulation' : ''}
                  `} 
                  {...listeners}
                  role="button"
                  aria-label="Drag to reorder"
                  tabIndex={0}
                >
                  <span className={`material-icons ${touchMode ? 'text-primary-600' : 'text-gray-500'}`}>
                    drag_indicator
                  </span>
                </div>
                <h3 className="font-semibold text-base">{task.name}</h3>
              </div>
              {task.description && (
                <p className="text-sm text-gray-600 mb-2 line-clamp-2">{task.description}</p>
              )}
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <StatusBadge status={task.status} />
                {task.assignedTo && (
                  <Badge variant="outline" className="text-xs">
                    <span className="material-icons text-xs mr-1">person</span>
                    {task.assignedTo}
                  </Badge>
                )}
              </div>
            </div>
            <div className="flex flex-col items-end space-y-2">
              <PriorityIndicator priority={task.priority} />
              <div className="text-xs text-gray-500">
                Readiness: {task.readinessPercentage}%
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

interface SortableTasksProps {
  projectId: number;
}

export function SortableTasks({ projectId }: SortableTasksProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const { toast } = useToast();
  
  // Check if the device is mobile
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    // Initial check
    checkIsMobile();
    
    // Add event listener for window resize
    window.addEventListener('resize', checkIsMobile);
    
    // Clean up
    return () => {
      window.removeEventListener('resize', checkIsMobile);
    };
  }, []);
  
  // Configure sensors based on device type
  const sensors = useSensors(
    // Enhanced pointer sensor with better distance detection for desktop
    useSensor(PointerSensor, {
      activationConstraint: {
        // Reduced activation distance for better control
        distance: isMobile ? 5 : 8,
      },
    }),
    // Better touch control for mobile
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 100,
        tolerance: 5,
      },
    }),
    // Keyboard controls for accessibility
    useSensor(KeyboardSensor)
  );

  const { isLoading, data } = useQuery<Task[]>({
    queryKey: ['/api/projects', projectId, 'tasks'],
  });
  
  // Update tasks when data is loaded
  useEffect(() => {
    if (data) {
      setTasks(data);
    }
  }, [data]);

  const updateTaskOrderMutation = useMutation({
    mutationFn: async (orderedTasks: { id: number, priority: number }[]) => {
      return apiRequest('POST', `/api/projects/${projectId}/reorder-tasks`, { tasks: orderedTasks });
    },
    onSuccess: (data: any) => {
      if (data && Array.isArray(data)) {
        setTasks(data);
      }
      queryClient.invalidateQueries({ queryKey: ['/api/projects', projectId, 'tasks'] });
      toast({
        title: 'Tasks reordered',
        description: 'The task priorities have been updated successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to reorder tasks',
        variant: 'destructive',
      });
    }
  });
  
  // Handle drag start
  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    setActiveId(active.id as number);
    
    // Add haptic feedback on mobile devices if supported
    if (isMobile && 'navigator' in window && 'vibrate' in navigator) {
      try {
        navigator.vibrate(50); // Short vibration
      } catch (e) {
        // Vibration not supported or disabled
      }
    }
  };
  
  // Handle drag over
  const handleDragOver = (event: DragOverEvent) => {
    // Provide visual feedback during dragging
  };

  // Handle drag cancel
  const handleDragCancel = (event: DragCancelEvent) => {
    setActiveId(null);
    
    // Provide feedback that drag was cancelled
    if (isMobile) {
      try {
        navigator.vibrate([50, 100, 50]); // Pattern for cancelled operation
      } catch (e) {
        // Vibration not supported or disabled
      }
    }
  };

  // Handle drag end
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    
    if (over && active.id !== over.id) {
      setTasks((items) => {
        const oldIndex = items.findIndex(item => item.id === active.id);
        const newIndex = items.findIndex(item => item.id === over.id);
        
        const reordered = arrayMove(items, oldIndex, newIndex);
        
        // Update priorities based on new order
        const updatedTasks = reordered.map((task, index) => ({
          ...task,
          priority: index
        }));
        
        // Send prioritized tasks to the backend
        updateTaskOrderMutation.mutate(
          updatedTasks.map(task => ({ id: task.id, priority: task.priority }))
        );
        
        // Add haptic feedback on mobile devices if supported
        if (isMobile && 'navigator' in window && 'vibrate' in navigator) {
          try {
            navigator.vibrate(100); // Longer vibration for successful completion
          } catch (e) {
            // Vibration not supported or disabled
          }
        }
        
        return updatedTasks;
      });
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <p className="mt-2">Loading tasks...</p>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500 mb-4">No tasks found for this project.</p>
        <Link to={`/projects/${projectId}/tasks/new`}>
          <Button className="animate-pulse">
            <span className="material-icons mr-2">add_circle</span>
            Create New Task
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">
            <div className="flex items-center justify-between">
              <span>Project Tasks</span>
              <Badge variant="outline" className="ml-2">
                {tasks.length} tasks
              </Badge>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center mb-4 p-2 bg-amber-50 rounded-md border border-amber-200">
            <span className="material-icons text-amber-600 mr-2">touch_app</span>
            <p className="text-sm text-amber-800">
              {isMobile 
                ? "Tap and hold the drag handle, then move tasks to reorder them" 
                : "Drag and drop tasks to reorder them by priority. Higher tasks have higher priority."
              }
            </p>
          </div>
          
          <DndContext 
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
            onDragCancel={handleDragCancel}
            measuring={{
              droppable: {
                strategy: MeasuringStrategy.Always
              }
            }}
          >
            <SortableContext 
              items={tasks.map(task => task.id)}
              strategy={verticalListSortingStrategy}
            >
              {tasks.map((task) => (
                <SortableTaskItem 
                  key={task.id} 
                  task={task} 
                  isActive={activeId === task.id}
                  isMobile={isMobile}
                />
              ))}
            </SortableContext>
          </DndContext>
        </CardContent>
      </Card>
    </div>
  );
}