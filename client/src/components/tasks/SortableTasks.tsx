import React, { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/ui/status-badge";
import { PriorityIndicator } from "@/components/ui/priority-indicator";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, verticalListSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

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
}

function SortableTaskItem({ task }: SortableTaskItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: task.id });
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      {...attributes} 
      {...listeners}
      className="cursor-grab active:cursor-grabbing"
    >
      <Card className="mb-2 hover:shadow-md transition-shadow border-l-4 border-l-primary">
        <CardContent className="py-4">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <div className="flex items-center mb-2">
                <div className="flex items-center mr-2">
                  <span className="material-icons text-gray-500 mr-1">drag_indicator</span>
                </div>
                <h3 className="font-semibold text-base">{task.name}</h3>
              </div>
              {task.description && (
                <p className="text-sm text-gray-600 mb-2 line-clamp-2">{task.description}</p>
              )}
              <div className="flex items-center mt-2 space-x-2">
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
  const { toast } = useToast();
  
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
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

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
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
        
        return updatedTasks;
      });
    }
  };

  if (isLoading) {
    return <div className="text-center py-8">Loading tasks...</div>;
  }

  if (tasks.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500 mb-4">No tasks found for this project.</p>
        <Button>Create New Task</Button>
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
          <p className="text-sm text-muted-foreground mb-4">
            Drag and drop tasks to reorder them by priority. Higher tasks have higher priority.
          </p>
          
          <DndContext 
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext 
              items={tasks.map(task => task.id)}
              strategy={verticalListSortingStrategy}
            >
              {tasks.map((task) => (
                <SortableTaskItem key={task.id} task={task} />
              ))}
            </SortableContext>
          </DndContext>
        </CardContent>
      </Card>
    </div>
  );
}