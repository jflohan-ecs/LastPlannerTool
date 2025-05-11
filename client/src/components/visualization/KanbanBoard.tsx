import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CalendarDays, Clock, UserCheck, ArrowUpRight } from 'lucide-react';

interface Task {
  id: number;
  name: string;
  description: string | null;
  status: string;
  sessionId: number;
  duration: number;
  responsible: string | null;
  plannedStart: Date | null;
  plannedEnd: Date | null;
  actualStart: Date | null;
  actualEnd: Date | null;
  discipline: string | null;
  function: string | null;
  order: number;
  priority: number | null;
  completionPercentage: number | null;
}

interface KanbanBoardProps {
  tasks: Task[];
  onTaskUpdate: (task: Task) => void;
}

export default function KanbanBoard({ tasks, onTaskUpdate }: KanbanBoardProps) {
  const [columns, setColumns] = useState<{ [key: string]: Task[] }>({
    not_started: [],
    in_progress: [],
    completed: [],
    blocked: [],
  });

  useEffect(() => {
    const grouped = tasks.reduce((acc, task) => {
      const status = task.status || 'not_started';
      if (!acc[status]) acc[status] = [];
      acc[status].push(task);
      return acc;
    }, {} as { [key: string]: Task[] });

    // Sort each column by order
    Object.keys(grouped).forEach(key => {
      grouped[key].sort((a, b) => (a.order || 0) - (b.order || 0));
    });

    setColumns(grouped);
  }, [tasks]);

  const getColumnTitle = (key: string) => {
    switch (key) {
      case 'not_started': return 'Not Started';
      case 'in_progress': return 'In Progress';
      case 'completed': return 'Completed';
      case 'blocked': return 'Blocked';
      default: return key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    }
  };

  const getColumnColor = (key: string) => {
    switch (key) {
      case 'not_started': return 'bg-gray-100 border-gray-200';
      case 'in_progress': return 'bg-blue-50 border-blue-200';
      case 'completed': return 'bg-green-50 border-green-200';
      case 'blocked': return 'bg-red-50 border-red-200';
      default: return 'bg-gray-100 border-gray-200';
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'not_started': return 'bg-gray-200 hover:bg-gray-300 text-gray-700';
      case 'in_progress': return 'bg-blue-200 hover:bg-blue-300 text-blue-700';
      case 'completed': return 'bg-green-200 hover:bg-green-300 text-green-700';
      case 'blocked': return 'bg-red-200 hover:bg-red-300 text-red-700';
      default: return 'bg-gray-200 hover:bg-gray-300 text-gray-700';
    }
  };

  return (
    <div className="w-full h-full flex flex-col">
      <div className="text-sm mb-2 text-muted-foreground">
        This Kanban board shows tasks grouped by status, allowing for easy visualization of workflow and progress.
      </div>
      
      <div className="flex-1 overflow-x-auto">
        <div className="flex h-full space-x-4 p-2">
          {Object.keys(columns).map(columnKey => (
            <div 
              key={columnKey} 
              className={`flex-1 min-w-[300px] rounded-md border ${getColumnColor(columnKey)} flex flex-col`}
            >
              <div className="p-3 border-b font-medium flex justify-between items-center">
                <div>{getColumnTitle(columnKey)}</div>
                <Badge className="ml-2">
                  {columns[columnKey]?.length || 0}
                </Badge>
              </div>
              
              <div className="flex-1 p-2 overflow-y-auto">
                {columns[columnKey]?.length > 0 ? (
                  <div className="grid gap-2">
                    {columns[columnKey].map(task => (
                      <Card key={task.id} className="border shadow-sm">
                        <CardHeader className="p-3 pb-2">
                          <CardTitle className="text-sm flex justify-between">
                            <span className="truncate mr-2">{task.name}</span>
                            <Badge variant="outline" className={`text-xs ${getStatusBadgeColor(task.status)}`}>
                              {getColumnTitle(task.status)}
                            </Badge>
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="p-3 pt-0 text-xs text-muted-foreground space-y-2">
                          {task.description && <p className="text-xs line-clamp-2">{task.description}</p>}
                          
                          <div className="flex flex-wrap gap-2">
                            {task.function && (
                              <Badge variant="outline" className="bg-gray-100 text-gray-800">
                                {task.function}
                              </Badge>
                            )}
                            
                            {task.discipline && (
                              <Badge variant="outline" className="bg-gray-100 text-gray-800">
                                {task.discipline}
                              </Badge>
                            )}
                          </div>
                          
                          <div className="grid grid-cols-2 gap-2">
                            <div className="flex items-center text-xs">
                              <Clock className="h-3 w-3 mr-1" />
                              <span>{task.duration} days</span>
                            </div>
                            
                            {task.responsible && (
                              <div className="flex items-center text-xs">
                                <UserCheck className="h-3 w-3 mr-1" />
                                <span className="truncate">{task.responsible}</span>
                              </div>
                            )}
                            
                            {task.plannedStart && (
                              <div className="flex items-center text-xs">
                                <CalendarDays className="h-3 w-3 mr-1" />
                                <span>{new Date(task.plannedStart).toLocaleDateString()}</span>
                              </div>
                            )}
                            
                            {task.completionPercentage !== null && (
                              <div className="flex items-center text-xs">
                                <ArrowUpRight className="h-3 w-3 mr-1" />
                                <span>{task.completionPercentage}% complete</span>
                              </div>
                            )}
                          </div>
                          
                          {task.completionPercentage !== null && (
                            <div className="w-full bg-gray-200 rounded-full h-1.5">
                              <div 
                                className="bg-blue-600 h-1.5 rounded-full" 
                                style={{ width: `${task.completionPercentage}%` }}
                              />
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="flex h-full items-center justify-center p-4 text-sm text-muted-foreground border border-dashed rounded-md">
                    No tasks in this status
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}