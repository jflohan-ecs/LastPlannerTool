import React, { useState, useEffect } from 'react';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription 
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { 
  ChevronLeft, 
  ChevronRight, 
  ZoomIn, 
  ZoomOut,
  Calendar, 
  Link as LinkIcon
} from 'lucide-react';
import { format, addDays, startOfWeek, endOfWeek, differenceInDays, isSameDay, isWithinInterval } from 'date-fns';
import { PullTask, TaskPrerequisite } from '@shared/schema';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface Task extends PullTask {
  prerequisites?: TaskPrerequisite[];
  successors?: TaskPrerequisite[];
}

interface GanttChartProps {
  tasks: Task[];
  startDate?: Date;
  endDate?: Date;
  onTaskClick?: (task: Task) => void;
}

const GanttChart: React.FC<GanttChartProps> = ({ 
  tasks, 
  startDate: propStartDate, 
  endDate: propEndDate,
  onTaskClick
}) => {
  // Calculate default date range if not provided
  const calculateDateRange = () => {
    if (tasks.length === 0) {
      const today = new Date();
      return {
        start: startOfWeek(today),
        end: endOfWeek(addDays(today, 14))
      };
    }

    let minDate = new Date();
    let maxDate = new Date();
    
    tasks.forEach(task => {
      if (task.scheduledStartDate && new Date(task.scheduledStartDate) < minDate) {
        minDate = new Date(task.scheduledStartDate);
      }
      if (task.scheduledEndDate && new Date(task.scheduledEndDate) > maxDate) {
        maxDate = new Date(task.scheduledEndDate);
      }
    });

    // Add padding to date range
    return {
      start: startOfWeek(addDays(minDate, -3)),
      end: endOfWeek(addDays(maxDate, 3))
    };
  };

  const [dateRange, setDateRange] = useState(() => {
    const calculatedRange = calculateDateRange();
    return {
      start: propStartDate || calculatedRange.start,
      end: propEndDate || calculatedRange.end
    };
  });

  const [zoomLevel, setZoomLevel] = useState(1); // 1 = days, 2 = weeks, 0.5 = half-days
  
  useEffect(() => {
    if (propStartDate || propEndDate) {
      setDateRange({
        start: propStartDate || dateRange.start,
        end: propEndDate || dateRange.end
      });
    }
  }, [propStartDate, propEndDate]);

  // Generate array of days between start and end dates
  const generateDays = () => {
    const days = [];
    const totalDays = differenceInDays(dateRange.end, dateRange.start) + 1;
    
    for (let i = 0; i < totalDays; i++) {
      days.push(addDays(dateRange.start, i));
    }
    
    return days;
  };

  const days = generateDays();

  // Shift date range
  const shiftRange = (direction: 'forward' | 'backward') => {
    const rangeLength = differenceInDays(dateRange.end, dateRange.start);
    
    if (direction === 'forward') {
      setDateRange({
        start: addDays(dateRange.start, Math.round(rangeLength / 2)),
        end: addDays(dateRange.end, Math.round(rangeLength / 2))
      });
    } else {
      setDateRange({
        start: addDays(dateRange.start, -Math.round(rangeLength / 2)),
        end: addDays(dateRange.end, -Math.round(rangeLength / 2))
      });
    }
  };

  // Adjust zoom level
  const adjustZoom = (direction: 'in' | 'out') => {
    const newZoom = direction === 'in' 
      ? Math.min(zoomLevel * 1.5, 2) 
      : Math.max(zoomLevel / 1.5, 0.5);
    
    setZoomLevel(newZoom);
  };

  // Get task position on the chart
  const getTaskPosition = (task: Task) => {
    if (!task.scheduledStartDate || !task.scheduledEndDate) {
      return null;
    }

    const taskStart = new Date(task.scheduledStartDate);
    const taskEnd = new Date(task.scheduledEndDate);

    // Task is outside of date range
    if (taskEnd < dateRange.start || taskStart > dateRange.end) {
      return null;
    }

    // Calculate position
    const startPos = Math.max(
      0, 
      differenceInDays(taskStart, dateRange.start)
    );
    
    const durationDays = Math.min(
      differenceInDays(taskEnd, dateRange.start) + 1,
      differenceInDays(dateRange.end, dateRange.start) + 1
    ) - startPos;

    return {
      left: `${(startPos / days.length) * 100}%`,
      width: `${(durationDays / days.length) * 100}%`,
    };
  };

  return (
    <Card className="w-full overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle>Gantt Chart</CardTitle>
          <CardDescription>
            {format(dateRange.start, 'dd MMM yyyy')} - {format(dateRange.end, 'dd MMM yyyy')}
          </CardDescription>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => adjustZoom('out')}
            disabled={zoomLevel <= 0.5}
          >
            <ZoomOut className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => adjustZoom('in')}
            disabled={zoomLevel >= 2}
          >
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => shiftRange('backward')}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => shiftRange('forward')}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <div className="min-w-max">
            {/* Header with dates */}
            <div className="flex border-b sticky top-0 bg-background z-10">
              <div className="w-64 min-w-64 border-r p-2 flex items-center font-medium">
                <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
                Task Name
              </div>
              <div className="flex-1 flex">
                {days.map((day, index) => (
                  <div 
                    key={index}
                    className={cn(
                      "text-center p-2 border-r flex-1 min-w-16 text-xs font-medium",
                      day.getDay() === 0 || day.getDay() === 6 ? "bg-muted/50" : ""
                    )}
                  >
                    <div>{format(day, 'EEE')}</div>
                    <div>{format(day, 'dd MMM')}</div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Tasks */}
            <div className="divide-y">
              {tasks.map((task) => {
                const position = getTaskPosition(task);
                
                if (!position) return null;
                
                // Determine color based on status or use task color if present
                let statusColor = '';
                switch (task.status) {
                  case 'not_started':
                    statusColor = 'bg-gray-300';
                    break;
                  case 'in_progress':
                    statusColor = 'bg-blue-400';
                    break;
                  case 'completed':
                    statusColor = 'bg-green-400';
                    break;
                  case 'blocked':
                    statusColor = 'bg-red-400';
                    break;
                  default:
                    statusColor = 'bg-gray-300';
                }
                
                const color = task.color ? `bg-[${task.color}]` : statusColor;
                
                return (
                  <div key={task.id} className="flex items-center relative hover:bg-muted/20">
                    <div 
                      className="w-64 min-w-64 border-r p-2 truncate cursor-pointer"
                      onClick={() => onTaskClick && onTaskClick(task)}
                    >
                      <div className="font-medium truncate">{task.name}</div>
                      <div className="text-xs text-muted-foreground truncate">
                        {task.responsible}
                        {task.discipline && ` • ${task.discipline.replace('_', ' ')}`}
                      </div>
                    </div>
                    <div className="flex-1 relative min-h-[60px]">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div
                              className={cn(
                                `absolute h-8 rounded-md border cursor-pointer flex items-center justify-between px-2 text-xs font-medium text-background`,
                                color,
                                task.status === 'completed' ? 'opacity-75' : 'opacity-90'
                              )}
                              style={{
                                top: '16px',
                                left: position.left,
                                width: position.width,
                              }}
                              onClick={() => onTaskClick && onTaskClick(task)}
                            >
                              <span className="truncate pr-1">{task.name}</span>
                              {(task.prerequisites?.length || task.successors?.length) && (
                                <LinkIcon className="h-3 w-3 flex-shrink-0" />
                              )}
                            </div>
                          </TooltipTrigger>
                          <TooltipContent>
                            <div className="font-medium">{task.name}</div>
                            <div className="text-xs">Status: {task.status.replace('_', ' ')}</div>
                            {task.discipline && (
                              <div className="text-xs">Discipline: {task.discipline.replace('_', ' ')}</div>
                            )}
                            {task.function && (
                              <div className="text-xs">Function: {task.function}</div>
                            )}
                            <div className="text-xs">Assigned: {task.responsible}</div>
                            <div className="text-xs">
                              {task.scheduledStartDate && format(new Date(task.scheduledStartDate), 'dd MMM')} - 
                              {task.scheduledEndDate && format(new Date(task.scheduledEndDate), 'dd MMM')}
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default GanttChart;