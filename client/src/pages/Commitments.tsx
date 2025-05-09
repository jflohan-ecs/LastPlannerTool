import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import KanbanBoard from "@/components/ui/kanban/KanbanBoard";
import { KanbanColumn, KanbanTask } from "@/components/dashboard/WeeklyCommitmentBoard";
import AppLayout from "@/components/layout/AppLayout";

// Types for our data
interface Task {
  id: number;
  name: string;
  description: string | null;
  tradeId: number | null;
  assignedTo: string | null;
  plannedStart: string | null;
  plannedEnd: string | null;
  duration: number;
  status: string;
  readinessPercentage: number;
}

interface Trade {
  id: number;
  name: string;
  color: string;
}

interface User {
  id: number;
  username: string;
  fullName: string;
}

interface Commitment {
  id: number;
  taskId: number;
  userId: number;
  committedStart: string;
  committedEnd: string;
  status: string;
  completed: boolean;
}

export default function Commitments() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [currentWeek, setCurrentWeek] = useState(getCurrentWeekRange());
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);
  const { toast } = useToast();

  const { data: tasks = [], isLoading: isLoadingTasks } = useQuery({
    queryKey: ['/api/projects/1/tasks'],
  });

  const { data: trades = [], isLoading: isLoadingTrades } = useQuery({
    queryKey: ['/api/trades'],
  });

  const { data: commitments = [], isLoading: isLoadingCommitments } = useQuery({
    queryKey: ['/api/projects/1/commitments'],
  });

  const { data: users = [], isLoading: isLoadingUsers } = useQuery({
    queryKey: ['/api/users'],
  });

  // Get current week's monday and sunday
  function getCurrentWeekRange() {
    const now = new Date();
    const dayOfWeek = now.getDay(); // 0 is Sunday, 1 is Monday, etc.
    
    // Calculate days to subtract to get to Monday
    const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    
    // Create a new date for Monday
    const monday = new Date(now);
    monday.setDate(now.getDate() - daysToMonday);
    monday.setHours(0, 0, 0, 0);
    
    // Create a new date for Sunday (6 days after Monday)
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    sunday.setHours(23, 59, 59, 999);
    
    // Format dates as strings
    const formatDate = (date: Date) => {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };
    
    return `${formatDate(monday)} - ${formatDate(sunday)}`;
  }

  const createCommitmentMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const commitment = {
        taskId: Number(formData.get('taskId')),
        userId: Number(formData.get('userId')),
        committedStart: formData.get('committedStart'),
        committedEnd: formData.get('committedEnd'),
        status: "planned",
        completed: false
      };
      
      return apiRequest('POST', '/api/commitments', commitment);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects/1/commitments'] });
      setIsCreateDialogOpen(false);
      toast({
        title: 'Commitment created',
        description: 'The commitment has been successfully added to the board.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to create commitment',
        variant: 'destructive',
      });
    }
  });

  const updateCommitmentStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      return apiRequest('PUT', `/api/commitments/${id}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects/1/commitments'] });
      toast({
        title: 'Status updated',
        description: 'The commitment status has been successfully updated.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to update status',
        variant: 'destructive',
      });
    }
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createCommitmentMutation.mutate(formData);
  };

  const handlePreviousWeek = () => {
    // This would update the date range and refetch commitments for the previous week
    toast({
      title: 'Feature coming soon',
      description: 'This feature will be available in the next update.',
    });
  };

  const handleNextWeek = () => {
    // This would update the date range and refetch commitments for the next week
    toast({
      title: 'Feature coming soon',
      description: 'This feature will be available in the next update.',
    });
  };

  // Convert our commitments data to the format expected by KanbanBoard
  const getKanbanColumns = (): KanbanColumn[] => {
    // Group tasks by status
    const todoTasks: KanbanTask[] = [];
    const inProgressTasks: KanbanTask[] = [];
    const qualityCheckTasks: KanbanTask[] = [];
    const completedTasks: KanbanTask[] = [];

    // Map commitments to kanban tasks
    commitments.forEach((commitment: Commitment) => {
      const task = tasks.find((t: Task) => t.id === commitment.taskId);
      const trade = task?.tradeId ? trades.find((t: Trade) => t.id === task.tradeId) : null;
      const user = users.find((u: User) => u.id === commitment.userId);

      if (!task) return;

      const kanbanTask: KanbanTask = {
        id: commitment.id.toString(),
        title: task.name,
        trade: trade?.name || 'Unknown',
        team: user?.fullName || task.assignedTo || 'Unassigned',
        readiness: task.readinessPercentage,
      };

      // Add days remaining or completed flag
      if (commitment.completed) {
        kanbanTask.completed = true;
      } else {
        const committedDate = new Date(commitment.committedEnd);
        const today = new Date();
        const diffTime = committedDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        kanbanTask.daysRemaining = diffDays;
      }

      // Add to appropriate column based on status
      switch (commitment.status) {
        case 'planned':
          todoTasks.push(kanbanTask);
          break;
        case 'in_progress':
          inProgressTasks.push(kanbanTask);
          break;
        case 'quality_check':
          qualityCheckTasks.push(kanbanTask);
          break;
        case 'completed':
          completedTasks.push(kanbanTask);
          break;
      }
    });

    return [
      {
        id: "todo",
        title: "To Do",
        tasks: todoTasks
      },
      {
        id: "in-progress",
        title: "In Progress",
        tasks: inProgressTasks
      },
      {
        id: "quality-check",
        title: "Quality Check",
        tasks: qualityCheckTasks
      },
      {
        id: "completed",
        title: "Completed",
        tasks: completedTasks
      }
    ];
  };

  const handleTaskSelect = (taskId: number) => {
    setSelectedTaskId(taskId);
    setIsCreateDialogOpen(true);
  };

  // Mock user for AppLayout
  const mockUser = {
    id: 1,
    username: "johndoe",
    fullName: "John Doe"
  };

  const handleLogout = () => {
    // Mock logout functionality
    console.log("Logout clicked");
  };

  return (
    <AppLayout user={mockUser} onLogout={handleLogout}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Weekly Commitment Board</h1>
          <p className="text-gray-600">Track and manage weekly task commitments</p>
        </div>
        <Button onClick={() => setIsCreateDialogOpen(true)}>
          <span className="material-icons mr-2 text-sm">add</span>
          Add Commitment
        </Button>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle>Weekly Commitments</CardTitle>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="icon" onClick={handlePreviousWeek}>
              <span className="material-icons text-sm">chevron_left</span>
            </Button>
            <span className="text-sm font-medium">{currentWeek}</span>
            <Button variant="outline" size="icon" onClick={handleNextWeek}>
              <span className="material-icons text-sm">chevron_right</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          {isLoadingCommitments || isLoadingTasks ? (
            <div className="text-center py-8">Loading commitments...</div>
          ) : (
            <div className="overflow-x-auto">
              <KanbanBoard columns={getKanbanColumns()} />
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add Weekly Commitment</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="taskId">Task</Label>
                <Select 
                  name="taskId" 
                  value={selectedTaskId?.toString() || ""}
                  onValueChange={(value) => setSelectedTaskId(Number(value))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a task" />
                  </SelectTrigger>
                  <SelectContent>
                    {tasks
                      .filter((task: Task) => task.status === 'planned' || task.status === 'ready')
                      .map((task: Task) => (
                        <SelectItem key={task.id} value={task.id.toString()}>{task.name}</SelectItem>
                      ))
                    }
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="userId">Assigned To</Label>
                <Select name="userId" defaultValue="">
                  <SelectTrigger>
                    <SelectValue placeholder="Select a team member" />
                  </SelectTrigger>
                  <SelectContent>
                    {users.map((user: User) => (
                      <SelectItem key={user.id} value={user.id.toString()}>{user.fullName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="committedStart">Start Date</Label>
                  <Input
                    id="committedStart"
                    name="committedStart"
                    type="date"
                    required
                  />
                </div>
                
                <div className="grid gap-2">
                  <Label htmlFor="committedEnd">End Date</Label>
                  <Input
                    id="committedEnd"
                    name="committedEnd"
                    type="date"
                    required
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createCommitmentMutation.isPending}>
                {createCommitmentMutation.isPending ? 'Adding...' : 'Add Commitment'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
