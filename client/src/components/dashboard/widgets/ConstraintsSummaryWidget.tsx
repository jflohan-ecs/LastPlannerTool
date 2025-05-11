import React from 'react';
import { createCustomWidget } from '@/lib/createCustomWidget';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { 
  AlertCircle, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  RefreshCw,
  ChevronRight,
  Filter
} from 'lucide-react';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Progress } from '@/components/ui/progress';
import { format, parseISO } from 'date-fns';

// Define the data type for constraint
interface Constraint {
  id: number;
  taskId: number;
  taskName: string;
  description: string;
  type: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'critical';
  dueDate: string | null;
  resolvedDate: string | null;
  assignedTo: string | null;
  createdAt: string;
  updatedAt: string;
}

// Define the data type for the widget
interface ConstraintsSummaryData {
  projectId: number;
  projectName: string;
  constraints: Constraint[];
  totalConstraints: number;
  openConstraints: number;
  resolvedConstraints: number;
  criticalConstraints: number;
  constraintsByType: Record<string, number>;
  constraintsByStatus: Record<string, number>;
  mostCommonType: string;
  nearestDueDate: string | null;
}

// Helper function to get status color
const getStatusColor = (status: string): string => {
  switch (status) {
    case 'open':
      return 'bg-yellow-100 text-yellow-800';
    case 'in_progress':
      return 'bg-blue-100 text-blue-800';
    case 'resolved':
      return 'bg-green-100 text-green-800';
    case 'closed':
      return 'bg-gray-100 text-gray-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

// Helper function to get priority color
const getPriorityColor = (priority: string): string => {
  switch (priority) {
    case 'low':
      return 'bg-blue-100 text-blue-800';
    case 'medium':
      return 'bg-yellow-100 text-yellow-800';
    case 'high':
      return 'bg-orange-100 text-orange-800';
    case 'critical':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

// Helper function to format priority label
const formatPriority = (priority: string): string => {
  return priority.charAt(0).toUpperCase() + priority.slice(1);
};

// Helper function to format status label
const formatStatus = (status: string): string => {
  switch (status) {
    case 'in_progress':
      return 'In Progress';
    default:
      return status.charAt(0).toUpperCase() + status.slice(1);
  }
};

// Function to transform the API data
const transformConstraintsData = (data: any): ConstraintsSummaryData => {
  if (!data) return {
    projectId: 0,
    projectName: '',
    constraints: [],
    totalConstraints: 0,
    openConstraints: 0,
    resolvedConstraints: 0,
    criticalConstraints: 0,
    constraintsByType: {},
    constraintsByStatus: {},
    mostCommonType: '',
    nearestDueDate: null
  };
  
  return data;
};

// Empty state component
const EmptyStateComponent = ({ refresh }: { refresh: () => void }) => (
  <div className="text-center py-6">
    <AlertCircle className="h-10 w-10 text-gray-300 mx-auto mb-3" />
    <h3 className="font-medium text-gray-700 mb-1">No Constraints Data Available</h3>
    <p className="text-sm text-gray-500 mb-4">
      There are no constraints tracked for this project yet.
    </p>
    <Button variant="outline" size="sm" onClick={refresh} className="mx-auto">
      <RefreshCw className="h-4 w-4 mr-2" />
      Refresh Data
    </Button>
  </div>
);

// Main content component
const ConstraintsSummaryContent = ({ 
  data, 
  isLoading,
  filter = 'all'
}: { 
  data: ConstraintsSummaryData; 
  isLoading: boolean;
  filter?: string;
}) => {
  const [activeFilter, setActiveFilter] = React.useState(filter);
  
  // Filter constraints based on the active filter
  const filteredConstraints = React.useMemo(() => {
    if (activeFilter === 'all') return data.constraints;
    if (activeFilter === 'open') return data.constraints.filter(c => c.status === 'open');
    if (activeFilter === 'in_progress') return data.constraints.filter(c => c.status === 'in_progress');
    if (activeFilter === 'critical') return data.constraints.filter(c => c.priority === 'critical');
    if (activeFilter === 'high') return data.constraints.filter(c => c.priority === 'high');
    if (activeFilter === 'due_soon') {
      const today = new Date();
      const nextWeek = new Date();
      nextWeek.setDate(today.getDate() + 7);
      
      return data.constraints.filter(c => {
        if (!c.dueDate) return false;
        const dueDate = parseISO(c.dueDate);
        return dueDate <= nextWeek && c.status !== 'resolved' && c.status !== 'closed';
      });
    }
    return data.constraints;
  }, [data.constraints, activeFilter]);
  
  const resolvedPercentage = data.totalConstraints > 0 
    ? Math.round((data.resolvedConstraints / data.totalConstraints) * 100) 
    : 0;
  
  return (
    <div className="space-y-4">
      {data.projectName && (
        <div className="flex justify-between items-center">
          <h3 className="font-medium">{data.projectName}</h3>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-8">
                <Filter className="h-3.5 w-3.5 mr-1" />
                <span className="text-xs">Filter</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Filter Constraints</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                onClick={() => setActiveFilter('all')}
                className={activeFilter === 'all' ? 'bg-blue-50' : ''}
              >
                All Constraints
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => setActiveFilter('open')}
                className={activeFilter === 'open' ? 'bg-blue-50' : ''}
              >
                Open Only
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => setActiveFilter('in_progress')}
                className={activeFilter === 'in_progress' ? 'bg-blue-50' : ''}
              >
                In Progress
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                onClick={() => setActiveFilter('critical')}
                className={activeFilter === 'critical' ? 'bg-blue-50' : ''}
              >
                Critical Priority
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => setActiveFilter('high')}
                className={activeFilter === 'high' ? 'bg-blue-50' : ''}
              >
                High Priority
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => setActiveFilter('due_soon')}
                className={activeFilter === 'due_soon' ? 'bg-blue-50' : ''}
              >
                Due This Week
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}
      
      {/* Summary metrics */}
      <div className="grid grid-cols-2 gap-3">
        <Card>
          <CardContent className="p-3">
            <div className="flex flex-col">
              <p className="text-xs text-gray-500">Total Constraints</p>
              <div className="flex items-end justify-between">
                <p className="text-lg font-semibold">{data.totalConstraints}</p>
                <div className="flex items-center">
                  <p className="text-xs text-gray-500 mr-1">Resolved:</p>
                  <p className="text-sm font-medium">{resolvedPercentage}%</p>
                </div>
              </div>
              <Progress value={resolvedPercentage} className="h-1 mt-1" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-3">
            <div className="flex flex-col">
              <p className="text-xs text-gray-500">Critical & High</p>
              <div className="flex items-center justify-between">
                <p className="text-lg font-semibold">{data.criticalConstraints}</p>
                {data.nearestDueDate && (
                  <Badge className="bg-red-100 text-red-800 text-xs">
                    Due {format(parseISO(data.nearestDueDate), 'dd/MM/yy')}
                  </Badge>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Status breakdown */}
      <div className="grid grid-cols-3 gap-2">
        <div className="bg-yellow-50 p-2 rounded-md flex flex-col items-center justify-center">
          <AlertCircle className="h-4 w-4 text-yellow-500 mb-1" />
          <p className="text-xs text-gray-700 font-medium">{data.constraintsByStatus?.open || 0}</p>
          <p className="text-xs text-gray-500">Open</p>
        </div>
        <div className="bg-blue-50 p-2 rounded-md flex flex-col items-center justify-center">
          <Clock className="h-4 w-4 text-blue-500 mb-1" />
          <p className="text-xs text-gray-700 font-medium">{data.constraintsByStatus?.in_progress || 0}</p>
          <p className="text-xs text-gray-500">In Progress</p>
        </div>
        <div className="bg-green-50 p-2 rounded-md flex flex-col items-center justify-center">
          <CheckCircle2 className="h-4 w-4 text-green-500 mb-1" />
          <p className="text-xs text-gray-700 font-medium">{data.constraintsByStatus?.resolved || 0}</p>
          <p className="text-xs text-gray-500">Resolved</p>
        </div>
      </div>
      
      <Separator />
      
      {/* Constraints list */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <h4 className="text-sm font-medium">
            {activeFilter !== 'all' 
              ? `${formatStatus(activeFilter)} Constraints (${filteredConstraints.length})` 
              : `Recent Constraints (${filteredConstraints.length})`}
          </h4>
        </div>
        
        <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
          {filteredConstraints.length === 0 ? (
            <p className="text-center text-sm text-gray-500 py-2">
              No constraints match the current filter.
            </p>
          ) : (
            filteredConstraints.slice(0, 5).map((constraint) => (
              <div 
                key={constraint.id}
                className="p-2 border rounded-md hover:border-blue-200 hover:bg-blue-50/30 transition-colors"
              >
                <div className="flex justify-between items-start">
                  <p className="text-sm font-medium line-clamp-1">{constraint.description}</p>
                  <Badge className={getPriorityColor(constraint.priority)}>
                    {formatPriority(constraint.priority)}
                  </Badge>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <p className="text-xs text-gray-500 line-clamp-1">
                    Task: {constraint.taskName}
                  </p>
                  <Badge variant="outline" className={getStatusColor(constraint.status)}>
                    {formatStatus(constraint.status)}
                  </Badge>
                </div>
                {constraint.dueDate && (
                  <p className="text-xs text-gray-500 mt-1">
                    Due: {format(parseISO(constraint.dueDate), 'dd/MM/yy')}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

// Footer with view all button
const WidgetFooter = ({ refresh }: { refresh: () => void }) => (
  <div className="flex justify-between items-center pt-2">
    <Button variant="ghost" size="sm" onClick={refresh} className="h-7 px-2 text-xs">
      <RefreshCw className="h-3 w-3 mr-1" />
      Refresh
    </Button>
    <Button variant="link" size="sm" className="h-7 px-2 text-xs">
      View All Constraints
      <ChevronRight className="h-3 w-3 ml-1" />
    </Button>
  </div>
);

// Create and export the widget
const ConstraintsSummaryWidget = createCustomWidget<ConstraintsSummaryData>({
  widgetName: 'ConstraintsSummaryWidget',
  defaultTitle: 'Constraints Summary',
  description: 'Overview of project constraints and their status',
  dataOptions: {
    url: '/api/projects/constraints/summary',
    queryKey: ['constraintsSummary'],
    refreshInterval: 60, // 60 seconds
    transformResponse: transformConstraintsData,
    defaultData: {
      projectId: 1,
      projectName: 'Central Tower Project',
      constraints: [
        {
          id: 1,
          taskId: 1,
          taskName: 'Foundation excavation',
          description: 'Pending city permit approval',
          type: 'Regulatory',
          status: 'in_progress',
          priority: 'critical',
          dueDate: new Date().toISOString(),
          resolvedDate: null,
          assignedTo: 'John Smith',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 2,
          taskId: 3,
          taskName: 'Concrete pouring',
          description: 'Weather delay due to forecasted rain',
          type: 'Environmental',
          status: 'open',
          priority: 'high',
          dueDate: new Date(Date.now() + 86400000 * 3).toISOString(),
          resolvedDate: null,
          assignedTo: 'Sarah Johnson',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 3,
          taskId: 5,
          taskName: 'Steel structure delivery',
          description: 'Supplier inventory shortage',
          type: 'Supply Chain',
          status: 'open',
          priority: 'medium',
          dueDate: new Date(Date.now() + 86400000 * 5).toISOString(),
          resolvedDate: null,
          assignedTo: 'Mike Chen',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ],
      totalConstraints: 6,
      openConstraints: 3,
      resolvedConstraints: 2,
      criticalConstraints: 2,
      constraintsByType: {
        'Regulatory': 2,
        'Environmental': 1,
        'Supply Chain': 2,
        'Design': 1
      },
      constraintsByStatus: {
        'open': 3,
        'in_progress': 1,
        'resolved': 2,
        'closed': 0
      },
      mostCommonType: 'Regulatory',
      nearestDueDate: new Date().toISOString()
    }
  },
  renderContent: ({ data, isLoading, widgetConfig }) => (
    <ConstraintsSummaryContent 
      data={data} 
      isLoading={isLoading}
      filter={widgetConfig?.config?.filter as string || 'all'} 
    />
  ),
  renderEmptyState: ({ refresh }) => <EmptyStateComponent refresh={refresh} />,
  renderFooter: ({ refresh }) => <WidgetFooter refresh={refresh} />
});

export default ConstraintsSummaryWidget;