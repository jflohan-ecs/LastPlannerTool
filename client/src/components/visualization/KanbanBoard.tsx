import React, { useState } from 'react';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription,
  CardFooter
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  AlertCircle,
  Calendar,
  ChevronDown,
  CheckCircle2,
  Clock,
  PlayCircle,
  PlusCircle,
  User,
  LucideIcon
} from 'lucide-react';
import { 
  DndContext,
  DragEndEvent, 
  DragOverlay, 
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy
} from '@dnd-kit/sortable';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { format } from 'date-fns';
import { PullTask } from '@shared/schema';
import { cn } from '@/lib/utils';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

interface Task extends PullTask {
  order?: number;
}

interface KanbanBoardProps {
  tasks: Task[];
  onTaskClick?: (task: Task) => void;
  onTaskUpdate?: (taskId: number, updatedData: Partial<Task>) => void;
  onTaskMove?: (taskId: number, newStatus: string) => void;
}

interface IKanbanColumn {
  id: string;
  title: string;
  icon: LucideIcon;
  tasks: Task[];
  color: string;
}

// Sortable task card component
const SortableTaskCard = ({ 
  task, 
  onTaskClick 
}: { 
  task: Task, 
  onTaskClick?: (task: Task) => void 
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: task.id.toString() });
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  // Format the due date if available
  const formattedDate = task.scheduledEndDate 
    ? format(new Date(task.scheduledEndDate), 'dd MMM')
    : null;

  // Determine color and icon based on task priority or status
  const getTradeColor = () => {
    if (task.color) return `bg-[${task.color}]`;
    return 'bg-gray-400';
  };

  return (
    <Card 
      ref={setNodeRef} 
      style={style}
      className="mb-2 cursor-grab active:cursor-grabbing"
      {...attributes}
      {...listeners}
      onClick={() => onTaskClick && onTaskClick(task)}
    >
      <CardContent className="p-3">
        <div className="flex justify-between items-start mb-2">
          <div className="font-medium truncate pr-2">{task.name}</div>
          <Badge variant="outline" className={cn("text-[10px]", getTradeColor())}>
            {task.discipline || (task.tradeId ? 'Trade' : '')}
          </Badge>
        </div>
        
        {task.description && (
          <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
            {task.description}
          </p>
        )}
        
        <div className="flex justify-between items-center text-xs text-muted-foreground mt-2">
          <div className="flex items-center">
            <User className="h-3 w-3 mr-1" />
            <span className="truncate">{task.responsible}</span>
          </div>
          
          {formattedDate && (
            <div className="flex items-center">
              <Calendar className="h-3 w-3 mr-1" />
              <span>{formattedDate}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

// Kanban column component
const KanbanColumn = ({ 
  column, 
  onTaskClick 
}: { 
  column: IKanbanColumn,
  onTaskClick?: (task: Task) => void 
}) => {
  const Icon = column.icon;
  
  return (
    <div className="flex flex-col h-full min-w-[280px] bg-muted/40 rounded-lg">
      <div className={cn("px-3 py-2 font-medium flex items-center sticky top-0 z-10 rounded-t-lg", `bg-${column.color}-50 dark:bg-${column.color}-950/20`)}>
        <Icon className={cn("h-4 w-4 mr-2", `text-${column.color}-500`)} />
        <div className={cn(`text-${column.color}-700 dark:text-${column.color}-300`)}>
          {column.title}
        </div>
        <Badge variant="outline" className="ml-2">
          {column.tasks.length}
        </Badge>
      </div>
      
      <div className="flex-1 p-2 overflow-y-auto max-h-[calc(100vh-220px)]">
        <SortableContext items={column.tasks.map(t => t.id.toString())} strategy={rectSortingStrategy}>
          {column.tasks.map((task) => (
            <SortableTaskCard 
              key={task.id} 
              task={task} 
              onTaskClick={onTaskClick}
            />
          ))}
        </SortableContext>
      </div>
    </div>
  );
};

const KanbanBoard: React.FC<KanbanBoardProps> = ({ 
  tasks, 
  onTaskClick,
  onTaskUpdate,
  onTaskMove
}) => {
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  
  // Group tasks by status
  const columns: IKanbanColumn[] = [
    {
      id: 'not_started',
      title: 'Not Started',
      icon: Clock,
      tasks: tasks.filter(task => task.status === 'not_started'),
      color: 'gray'
    },
    {
      id: 'in_progress',
      title: 'In Progress',
      icon: PlayCircle,
      tasks: tasks.filter(task => task.status === 'in_progress'),
      color: 'blue'
    },
    {
      id: 'completed',
      title: 'Completed',
      icon: CheckCircle2,
      tasks: tasks.filter(task => task.status === 'completed'),
      color: 'green'
    },
    {
      id: 'blocked',
      title: 'Blocked',
      icon: AlertCircle,
      tasks: tasks.filter(task => task.status === 'blocked'),
      color: 'red'
    }
  ];

  // Configure DnD sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    })
  );

  // Handle drag start
  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const taskId = parseInt(active.id.toString());
    const task = tasks.find(t => t.id === taskId);
    if (task) {
      setActiveTask(task);
    }
  };

  // Handle drag end
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over) return;
    
    // Find the column the task was dropped into
    const targetColumn = columns.find(column => 
      column.tasks.some(task => task.id.toString() === over.id) || column.id === over.id
    );
    
    if (targetColumn) {
      const taskId = parseInt(active.id.toString());
      
      // Update the task status based on the target column
      if (onTaskMove) {
        onTaskMove(taskId, targetColumn.id);
      }
    }
    
    setActiveTask(null);
  };

  // Filter options for tasks
  const [filterDiscipline, setFilterDiscipline] = useState<string | null>(null);
  
  // Get unique disciplines for filter dropdown
  const uniqueDisciplines = [...new Set(tasks
    .filter(task => task.discipline)
    .map(task => task.discipline))] as string[];

  // Apply filters to tasks
  const filteredTasks = filterDiscipline
    ? tasks.filter(task => task.discipline === filterDiscipline)
    : tasks;

  // Update the columns with filtered tasks
  const filteredColumns = columns.map(column => ({
    ...column,
    tasks: filteredTasks.filter(task => task.status === column.id)
  }));

  return (
    <Card className="w-full h-full">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-center">
          <div>
            <CardTitle>Kanban Board</CardTitle>
            <CardDescription>
              Track task status and workflow
            </CardDescription>
          </div>
          
          <div className="flex gap-2">
            {uniqueDisciplines.length > 0 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    {filterDiscipline ? filterDiscipline.replace('_', ' ') : 'All Disciplines'}
                    <ChevronDown className="ml-2 h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => setFilterDiscipline(null)}>
                    All Disciplines
                  </DropdownMenuItem>
                  {uniqueDisciplines.map(discipline => (
                    <DropdownMenuItem 
                      key={discipline} 
                      onClick={() => setFilterDiscipline(discipline)}
                    >
                      {discipline.replace('_', ' ')}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-3 overflow-hidden h-[calc(100%-80px)]">
        <DndContext
          sensors={sensors}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="flex space-x-4 h-full overflow-x-auto pb-4">
            {filteredColumns.map(column => (
              <KanbanColumn
                key={column.id}
                column={column}
                onTaskClick={onTaskClick}
              />
            ))}
          </div>
          
          <DragOverlay>
            {activeTask && (
              <Card className="w-[260px] shadow-lg">
                <CardContent className="p-3">
                  <div className="font-medium">{activeTask.name}</div>
                  {activeTask.description && (
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                      {activeTask.description}
                    </p>
                  )}
                </CardContent>
              </Card>
            )}
          </DragOverlay>
        </DndContext>
      </CardContent>
      
      <CardFooter className="border-t py-2 text-xs text-muted-foreground">
        Drag and drop tasks to change status
      </CardFooter>
    </Card>
  );
};

export default KanbanBoard;