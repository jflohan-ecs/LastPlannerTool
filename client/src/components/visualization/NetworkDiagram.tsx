import React, { useState, useRef, useEffect } from 'react';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  ZoomIn, 
  ZoomOut,
  LayoutGrid,
  NetworkIcon
} from 'lucide-react';
import { PullTask, TaskPrerequisite } from '@shared/schema';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface Task extends PullTask {
  prerequisites?: TaskPrerequisite[];
  successors?: TaskPrerequisite[];
  x?: number;
  y?: number;
}

interface NetworkDiagramProps {
  tasks: Task[];
  onTaskClick?: (task: Task) => void;
}

const NetworkDiagram: React.FC<NetworkDiagramProps> = ({ 
  tasks, 
  onTaskClick
}) => {
  const [zoom, setZoom] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [autoLayout, setAutoLayout] = useState(true);

  // Calculate positions using force-directed layout algorithm
  useEffect(() => {
    if (!containerRef.current || !autoLayout || tasks.length === 0) return;

    // Initialize positions if not set
    const tasksWithPositions = tasks.map((task, index) => {
      if (task.x === undefined || task.y === undefined) {
        // Arrange in a circle initially
        const angle = (index / tasks.length) * 2 * Math.PI;
        const radius = Math.min(dimensions.width, dimensions.height) * 0.35;
        return {
          ...task,
          x: dimensions.width / 2 + radius * Math.cos(angle),
          y: dimensions.height / 2 + radius * Math.sin(angle),
          vx: 0,
          vy: 0
        };
      }
      return { ...task, vx: 0, vy: 0 };
    });

    // Simple force-directed layout simulation
    const simulation = () => {
      // Apply forces
      tasksWithPositions.forEach(task => {
        // Repulsive force (nodes push each other away)
        tasksWithPositions.forEach(otherTask => {
          if (task.id === otherTask.id) return;

          const dx = task.x! - otherTask.x!;
          const dy = task.y! - otherTask.y!;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance === 0) return;

          // Repulsive force inversely proportional to distance
          const force = 1000 / (distance * distance);
          const forceX = dx / distance * force;
          const forceY = dy / distance * force;
          
          task.vx! += forceX;
          task.vy! += forceY;
        });

        // Attractive force for connected nodes
        task.prerequisites?.forEach(prereq => {
          const prerequisiteTask = tasksWithPositions.find(t => t.id === prereq.prerequisiteId);
          if (!prerequisiteTask) return;

          const dx = prerequisiteTask.x! - task.x!;
          const dy = prerequisiteTask.y! - task.y!;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance === 0) return;

          // Attractive force proportional to distance
          const force = distance * 0.05;
          const forceX = dx / distance * force;
          const forceY = dy / distance * force;
          
          task.vx! += forceX;
          task.vy! += forceY;
        });

        // Center gravity force
        const centerX = dimensions.width / 2;
        const centerY = dimensions.height / 2;
        const dx = centerX - task.x!;
        const dy = centerY - task.y!;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > 0) {
          const gravityForce = distance * 0.01;
          task.vx! += dx / distance * gravityForce;
          task.vy! += dy / distance * gravityForce;
        }
      });

      // Apply velocity with damping
      tasksWithPositions.forEach(task => {
        task.vx! *= 0.9; // Damping
        task.vy! *= 0.9;
        
        task.x! += task.vx!;
        task.y! += task.vy!;
        
        // Keep within bounds
        task.x = Math.max(50, Math.min(dimensions.width - 50, task.x!));
        task.y = Math.max(50, Math.min(dimensions.height - 50, task.y!));
      });

      // Update positions
      setTasks([...tasksWithPositions]);
    };

    // Run a few iterations of the simulation
    const iterations = 50; // Adjust as needed for performance vs. quality
    for (let i = 0; i < iterations; i++) {
      simulation();
    }

  }, [dimensions, autoLayout, tasks]);
  
  // Initialize with the provided tasks
  const [layoutTasks, setTasks] = useState<Task[]>(tasks);

  // Update the tasks when props change
  useEffect(() => {
    setTasks(tasks);
  }, [tasks]);

  // Update dimensions when container size changes
  useEffect(() => {
    if (!containerRef.current) return;
    
    const updateDimensions = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight
        });
      }
    };

    updateDimensions();
    
    const observer = new ResizeObserver(updateDimensions);
    observer.observe(containerRef.current);
    
    return () => {
      if (containerRef.current) {
        observer.unobserve(containerRef.current);
      }
    };
  }, []);

  // Mouse event handlers for panning
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    
    setOffset({
      x: offset.x + dx,
      y: offset.y + dy
    });
    
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Draw connections between tasks
  const renderConnections = () => {
    const connections: JSX.Element[] = [];
    
    layoutTasks.forEach(task => {
      if (!task.prerequisites) return;
      
      task.prerequisites.forEach(prereq => {
        const prerequisiteTask = layoutTasks.find(t => t.id === prereq.prerequisiteId);
        if (!prerequisiteTask || prerequisiteTask.x === undefined || prerequisiteTask.y === undefined) return;
        
        // Calculate start and end points
        const startX = prerequisiteTask.x;
        const startY = prerequisiteTask.y;
        const endX = task.x!;
        const endY = task.y!;
        
        // Calculate direction vector
        const dx = endX - startX;
        const dy = endY - startY;
        const length = Math.sqrt(dx * dx + dy * dy);
        
        // Normalize direction vector
        const dirX = dx / length;
        const dirY = dy / length;
        
        // Adjust start and end points to be on the edge of the nodes
        const nodeRadius = 40;
        const adjustedStartX = startX + dirX * nodeRadius;
        const adjustedStartY = startY + dirY * nodeRadius;
        const adjustedEndX = endX - dirX * nodeRadius;
        const adjustedEndY = endY - dirY * nodeRadius;
        
        // Calculate arrow points
        const arrowLength = 15;
        const arrowWidth = 8;
        const arrowAngle = Math.atan2(dy, dx);
        const arrowPoint1X = adjustedEndX - arrowLength * Math.cos(arrowAngle - Math.PI/6);
        const arrowPoint1Y = adjustedEndY - arrowLength * Math.sin(arrowAngle - Math.PI/6);
        const arrowPoint2X = adjustedEndX - arrowLength * Math.cos(arrowAngle + Math.PI/6);
        const arrowPoint2Y = adjustedEndY - arrowLength * Math.sin(arrowAngle + Math.PI/6);
        
        // Different line types based on relationship type
        let strokeDasharray = '';
        let relationshipLabel = '';
        
        if (prereq.relationshipType) {
          switch (prereq.relationshipType) {
            case 'finish_to_start':
              strokeDasharray = '';
              relationshipLabel = 'FS';
              break;
            case 'start_to_start':
              strokeDasharray = '5,5';
              relationshipLabel = 'SS';
              break;
            case 'finish_to_finish':
              strokeDasharray = '10,3';
              relationshipLabel = 'FF';
              break;
            case 'start_to_finish':
              strokeDasharray = '2,2';
              relationshipLabel = 'SF';
              break;
            default:
              strokeDasharray = '';
              relationshipLabel = '';
          }
        }
        
        // Add connection line and arrow
        connections.push(
          <g key={`${task.id}-${prereq.prerequisiteId}`}>
            <line
              x1={adjustedStartX}
              y1={adjustedStartY}
              x2={adjustedEndX}
              y2={adjustedEndY}
              stroke="currentColor"
              strokeWidth={2}
              strokeDasharray={strokeDasharray}
              className="text-muted-foreground"
            />
            <polygon
              points={`${adjustedEndX},${adjustedEndY} ${arrowPoint1X},${arrowPoint1Y} ${arrowPoint2X},${arrowPoint2Y}`}
              className="fill-muted-foreground"
            />
            {relationshipLabel && (
              <text
                x={(adjustedStartX + adjustedEndX) / 2}
                y={(adjustedStartY + adjustedEndY) / 2 - 10}
                className="text-xs font-medium fill-muted-foreground"
                textAnchor="middle"
              >
                {relationshipLabel}
              </text>
            )}
            {prereq.lagDays && prereq.lagDays > 0 && (
              <text
                x={(adjustedStartX + adjustedEndX) / 2}
                y={(adjustedStartY + adjustedEndY) / 2 + 10}
                className="text-xs fill-muted-foreground"
                textAnchor="middle"
              >
                +{prereq.lagDays}d
              </text>
            )}
          </g>
        );
      });
    });
    
    return connections;
  };

  return (
    <Card className="w-full h-full overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle>Network Diagram</CardTitle>
          <CardDescription>
            Task dependencies and relationships
          </CardDescription>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setZoom(Math.max(0.5, zoom - 0.1))}
            disabled={zoom <= 0.5}
          >
            <ZoomOut className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setZoom(Math.min(2, zoom + 0.1))}
            disabled={zoom >= 2}
          >
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => {
              setAutoLayout(!autoLayout);
              if (!autoLayout) {
                // Reset positions when re-enabling auto-layout
                setTasks(tasks.map(task => ({ ...task, x: undefined, y: undefined })));
              }
            }}
          >
            <LayoutGrid className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent 
        className="p-0 h-[calc(100%-60px)] bg-gray-50 dark:bg-slate-950/50 relative overflow-hidden"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        ref={containerRef}
      >
        <div
          className="absolute"
          style={{ 
            transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
            transformOrigin: 'center',
            width: '100%',
            height: '100%'
          }}
        >
          <svg width="100%" height="100%">
            {/* Draw connections between nodes */}
            {renderConnections()}
          </svg>
          
          {/* Draw nodes */}
          {layoutTasks.map((task) => {
            if (task.x === undefined || task.y === undefined) return null;
            
            // Determine color based on status or use task color if present
            let statusColor = '';
            switch (task.status) {
              case 'not_started':
                statusColor = 'bg-gray-300 border-gray-400';
                break;
              case 'in_progress':
                statusColor = 'bg-blue-400 border-blue-500';
                break;
              case 'completed':
                statusColor = 'bg-green-400 border-green-500';
                break;
              case 'blocked':
                statusColor = 'bg-red-400 border-red-500';
                break;
              default:
                statusColor = 'bg-gray-300 border-gray-400';
            }
            
            const color = task.color 
              ? `bg-[${task.color}] border-[${task.color}]` 
              : statusColor;
            
            return (
              <TooltipProvider key={task.id}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div
                      className={cn(
                        "absolute rounded-lg border-2 shadow-md flex flex-col items-center justify-center cursor-pointer text-center",
                        color
                      )}
                      style={{
                        left: task.x - 40,
                        top: task.y - 40,
                        width: 80,
                        height: 80,
                      }}
                      onClick={() => onTaskClick && onTaskClick(task)}
                    >
                      <div className="font-medium text-xs text-background truncate px-1 w-full">
                        {task.name}
                      </div>
                      <div className="text-[10px] text-background opacity-80">
                        {task.discipline && task.discipline.split('_').join(' ')}
                      </div>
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
                      Dependencies: {task.prerequisites?.length || 0}
                    </div>
                    <div className="text-xs">
                      Successors: {task.successors?.length || 0}
                    </div>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

export default NetworkDiagram;