import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { format, formatDate, formatDateWithMonth } from '@/utils/dateFormatters';
import { parseISO, subDays, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay } from 'date-fns';
import { enGB } from 'date-fns/locale';

// UI Components
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Progress } from '@/components/ui/progress';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

// Icons
import { CalendarIcon, ChevronLeft, ChevronRight, BarChart2, PieChart as PieChartIcon, AlertTriangle, CheckCircle, Clock, XCircle, Filter, Download, ClipboardList } from 'lucide-react';

// Types for variance analysis
interface VarianceData {
  id: number;
  taskId: number;
  taskName: string;
  date: string;
  reason: string;
  description: string | null;
  responsible: string;
  expectedCompletion: string;
  actualCompletion: string | null;
  category: string;
  impact: 'high' | 'medium' | 'low';
  delayDays: number;
}

// Props for the component
interface VarianceAnalysisProps {
  projectId?: number;
  timeframe?: 'week' | 'month' | 'custom';
  startDate?: Date;
  endDate?: Date;
}

// Component for Variance Analysis Report
export default function VarianceAnalysis({ 
  projectId, 
  timeframe = 'week', 
  startDate: propStartDate, 
  endDate: propEndDate 
}: VarianceAnalysisProps) {
  // State
  const [activeTab, setActiveTab] = useState<'table' | 'charts'>('charts');
  const [dateRange, setDateRange] = useState<{ from: Date; to: Date }>(() => {
    if (propStartDate && propEndDate) {
      return { from: propStartDate, to: propEndDate };
    }
    
    const today = new Date();
    if (timeframe === 'week') {
      return {
        from: startOfWeek(today, { locale: enGB }),
        to: endOfWeek(today, { locale: enGB })
      };
    } else if (timeframe === 'month') {
      const start = new Date(today);
      start.setDate(1);
      const end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      return { from: start, to: end };
    }
    
    // Default to past 30 days
    return { from: subDays(today, 30), to: today };
  });

  const [filter, setFilter] = useState<{
    impact: string;
    category: string;
    responsible: string;
  }>({
    impact: 'all',
    category: 'all',
    responsible: 'all'
  });

  // Queries - Fetch variance logs
  const { data: varianceLogs, isLoading } = useQuery({
    queryKey: ['/api/projects', projectId, 'variance-logs', dateRange.from.toISOString(), dateRange.to.toISOString()],
    queryFn: () => {
      const queryString = new URLSearchParams({
        from: dateRange.from.toISOString(),
        to: dateRange.to.toISOString()
      }).toString();
      
      return apiRequest('GET', `/api/projects/${projectId}/variance-logs?${queryString}`)
        .then(res => res.json());
    },
    enabled: !!projectId && !!dateRange.from && !!dateRange.to
  });

  // Fetch tasks for reference
  const { data: tasks } = useQuery({
    queryKey: ['/api/projects', projectId, 'tasks'],
    queryFn: () => apiRequest('GET', `/api/projects/${projectId}/tasks`).then(res => res.json()),
    enabled: !!projectId
  });

  // Process the data for analysis
  const processedData: VarianceData[] = Array.isArray(varianceLogs) ? varianceLogs.map((log: any) => {
    const task = tasks?.find((t: any) => t.id === log.taskId) || {};
    
    // For demo purposes, generate some simulated categories and impacts
    // In a real implementation, these would come from the database
    const categories = ['design', 'material', 'labor', 'weather', 'equipment', 'coordination', 'other'];
    const impacts = ['high', 'medium', 'low'] as const;
    
    const category = categories[Math.floor(Math.random() * categories.length)];
    const impact = impacts[Math.floor(Math.random() * impacts.length)];
    
    return {
      id: log.id,
      taskId: log.taskId,
      taskName: task.name || 'Unknown Task',
      date: log.date,
      reason: log.reason,
      description: log.description,
      responsible: task.assignedTo || 'Unassigned',
      expectedCompletion: task.plannedEnd || 'Not set',
      actualCompletion: task.actualEnd || null,
      category,
      impact,
      delayDays: task.actualEnd && task.plannedEnd ? 
        Math.max(0, Math.floor((new Date(task.actualEnd).getTime() - new Date(task.plannedEnd).getTime()) / (1000 * 60 * 60 * 24))) : 
        0
    };
  }) : [];

  // Apply filters
  const filteredData = processedData.filter(item => {
    if (filter.impact !== 'all' && item.impact !== filter.impact) {
      return false;
    }
    if (filter.category !== 'all' && item.category !== filter.category) {
      return false;
    }
    if (filter.responsible !== 'all' && item.responsible !== filter.responsible) {
      return false;
    }
    return true;
  });

  // Prepare chart data
  const categoryChartData = (() => {
    const categoryMap = new Map<string, number>();
    
    filteredData.forEach(item => {
      const count = categoryMap.get(item.category) || 0;
      categoryMap.set(item.category, count + 1);
    });
    
    return Array.from(categoryMap.entries()).map(([name, value]) => ({ name, value }));
  })();

  const impactChartData = (() => {
    const impactMap = new Map<string, number>();
    
    filteredData.forEach(item => {
      const count = impactMap.get(item.impact) || 0;
      impactMap.set(item.impact, count + 1);
    });
    
    return Array.from(impactMap.entries()).map(([name, value]) => ({ name, value }));
  })();

  const responsibleChartData = (() => {
    const responsibleMap = new Map<string, number>();
    
    filteredData.forEach(item => {
      const count = responsibleMap.get(item.responsible) || 0;
      responsibleMap.set(item.responsible, count + 1);
    });
    
    return Array.from(responsibleMap.entries())
      .map(([name, value]) => ({ name: name || 'Unassigned', value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10); // Top 10 responsible parties
  })();

  // Weekly trend data
  const weeklyTrendData = (() => {
    if (!dateRange.from || !dateRange.to) return [];
    
    const days = eachDayOfInterval({ start: dateRange.from, end: dateRange.to });
    
    return days.map(day => {
      const count = filteredData.filter(item => {
        const itemDate = new Date(item.date);
        return isSameDay(itemDate, day);
      }).length;
      
      return {
        date: formatDate(day),
        count
      };
    });
  })();

  // Colors for charts
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658', '#8dd1e1'];
  const IMPACT_COLORS = {
    high: '#ef4444',
    medium: '#f97316',
    low: '#84cc16'
  };

  // Get unique categories and responsible parties for filters
  const uniqueCategories = Array.from(new Set(processedData.map(item => item.category)));
  const uniqueResponsibles = Array.from(new Set(processedData.map(item => item.responsible)));

  // Calculate summary metrics
  const totalVariances = filteredData.length;
  const highImpactCount = filteredData.filter(item => item.impact === 'high').length;
  const highImpactPercent = totalVariances > 0 ? Math.round((highImpactCount / totalVariances) * 100) : 0;
  
  const averageDelay = totalVariances > 0 ? 
    Math.round(filteredData.reduce((sum, item) => sum + item.delayDays, 0) / totalVariances) : 
    0;
  
  // Top categories
  const topCategories = categoryChartData.sort((a, b) => b.value - a.value).slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Header with date range selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Variance Analysis</h2>
          <p className="text-muted-foreground">
            Analyze task completion variances and identify patterns
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline">
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dateRange.from && dateRange.to ? (
                  <>
                    {formatDate(dateRange.from)} - {formatDate(dateRange.to)}
                  </>
                ) : (
                  "Select Date Range"
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar
                mode="range"
                selected={dateRange}
                onSelect={(range) => {
                  if (range?.from && range?.to) {
                    setDateRange({ from: range.from, to: range.to });
                  }
                }}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium">Total Variances</CardTitle>
            <CardDescription>For selected period</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalVariances}</div>
            <p className="text-sm text-muted-foreground mt-1">
              {dateRange.from && dateRange.to ? 
                `From ${formatDateWithMonth(dateRange.from)} to ${formatDateWithMonth(dateRange.to)}` : 
                'No date range selected'}
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium">High Impact</CardTitle>
            <CardDescription>Percentage of critical variances</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600">{highImpactPercent}%</div>
            <div className="mt-2">
              <Progress value={highImpactPercent} className="h-2" />
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              {highImpactCount} out of {totalVariances} total variances
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium">Average Delay</CardTitle>
            <CardDescription>Days per variance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{averageDelay} days</div>
            <p className="text-sm text-muted-foreground mt-1">
              Average delay time across all tasks
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Filters</CardTitle>
            <Filter className="h-4 w-4 text-muted-foreground" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Impact Level
              </label>
              <Select 
                value={filter.impact} 
                onValueChange={(value) => setFilter({...filter, impact: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Impacts" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Impacts</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">
                Category
              </label>
              <Select 
                value={filter.category} 
                onValueChange={(value) => setFilter({...filter, category: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {uniqueCategories.map(category => (
                    <SelectItem key={category} value={category}>
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">
                Responsible Party
              </label>
              <Select 
                value={filter.responsible} 
                onValueChange={(value) => setFilter({...filter, responsible: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Responsible Parties" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Responsible Parties</SelectItem>
                  {uniqueResponsibles.map(responsible => (
                    <SelectItem key={responsible} value={responsible}>
                      {responsible || 'Unassigned'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main content tabs */}
      <Tabs defaultValue={activeTab} onValueChange={(value) => setActiveTab(value as 'table' | 'charts')} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="charts" className="flex items-center">
            <BarChart2 className="h-4 w-4 mr-2" />
            Charts
          </TabsTrigger>
          <TabsTrigger value="table" className="flex items-center">
            <ClipboardList className="h-4 w-4 mr-2" />
            Detailed List
          </TabsTrigger>
        </TabsList>

        {/* Charts View */}
        <TabsContent value="charts" className="space-y-6">
          {/* Main insight cards */}
          {totalVariances > 0 ? (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Category distribution */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Variance Categories</CardTitle>
                    <CardDescription>Distribution by category type</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0">
                    {categoryChartData.length > 0 ? (
                      <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={categoryChartData}
                              cx="50%"
                              cy="50%"
                              labelLine={true}
                              label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                              outerRadius={100}
                              fill="#8884d8"
                              dataKey="value"
                            >
                              {categoryChartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                        No category data available
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Impact levels */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Impact Distribution</CardTitle>
                    <CardDescription>Breakdown by severity</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0">
                    {impactChartData.length > 0 ? (
                      <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={impactChartData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="value" name="Count">
                              {impactChartData.map((entry, index) => (
                                <Cell 
                                  key={`cell-${index}`} 
                                  fill={IMPACT_COLORS[entry.name as keyof typeof IMPACT_COLORS] || COLORS[index % COLORS.length]} 
                                />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                        No impact data available
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 gap-6">
                {/* Weekly trend */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Variance Trend</CardTitle>
                    <CardDescription>Daily occurrence over the selected period</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0">
                    {weeklyTrendData.length > 0 ? (
                      <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={weeklyTrendData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="date" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="count" name="Variances" fill="#8884d8" />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                        No trend data available
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Top contributors */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Top Contributors</CardTitle>
                    <CardDescription>Responsible parties with most variances</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0">
                    {responsibleChartData.length > 0 ? (
                      <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            layout="vertical"
                            data={responsibleChartData}
                          >
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis type="number" />
                            <YAxis dataKey="name" type="category" width={150} />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="value" name="Variances" fill="#82ca9d" />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                        No contributor data available
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Insights and recommendations */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Insights & Recommendations</CardTitle>
                  <CardDescription>Analysis based on variance patterns</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Key insights */}
                    <div>
                      <h4 className="font-medium text-base mb-2">Key Insights:</h4>
                      <ul className="list-disc pl-5 space-y-1">
                        {topCategories.length > 0 && (
                          <li>
                            <span className="font-medium">{topCategories[0].name}</span> is the most common 
                            variance category ({topCategories[0].value} occurrences), 
                            suggesting potential systemic issues.
                          </li>
                        )}
                        {highImpactPercent > 20 && (
                          <li>
                            High proportion of high-impact variances ({highImpactPercent}%) indicates
                            critical issues requiring immediate attention.
                          </li>
                        )}
                        {averageDelay > 0 && (
                          <li>
                            Average delay of {averageDelay} days per variance suggests significant
                            schedule impact that may affect downstream activities.
                          </li>
                        )}
                      </ul>
                    </div>

                    {/* Recommendations */}
                    <div>
                      <h4 className="font-medium text-base mb-2">Recommendations:</h4>
                      <ul className="list-disc pl-5 space-y-1">
                        {topCategories.length > 0 && (
                          <li>
                            Focus improvement efforts on {topCategories[0].name} issues by
                            conducting specialized training and process reviews.
                          </li>
                        )}
                        {highImpactPercent > 20 && (
                          <li>
                            Implement additional controls for high-impact variance categories
                            to reduce schedule risks.
                          </li>
                        )}
                        {averageDelay > 0 && (
                          <li>
                            Revise buffer times in the schedule to account for the observed
                            average delay of {averageDelay} days.
                          </li>
                        )}
                        <li>
                          Conduct targeted coaching sessions with teams/individuals showing
                          higher variance rates.
                        </li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center border rounded-lg">
              <AlertTriangle className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="font-medium text-lg">No variance data available</h3>
              <p className="text-muted-foreground max-w-md">
                There are no variances recorded for the selected time period and filters.
                Try adjusting your filters or selecting a different date range.
              </p>
            </div>
          )}
        </TabsContent>

        {/* Detailed List View */}
        <TabsContent value="table">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="text-lg">Variance Details</CardTitle>
                <Button variant="outline" size="sm" className="h-8">
                  <Download className="h-4 w-4 mr-2" />
                  Export Data
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {filteredData.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Task</TableHead>
                      <TableHead>Responsible</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Impact</TableHead>
                      <TableHead>Reason</TableHead>
                      <TableHead>Delay</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredData.map((variance) => (
                      <TableRow key={variance.id}>
                        <TableCell>{formatDate(new Date(variance.date))}</TableCell>
                        <TableCell className="font-medium">{variance.taskName}</TableCell>
                        <TableCell>{variance.responsible || 'Unassigned'}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">
                            {variance.category}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant={variance.impact === 'high' ? 'destructive' : 
                                   variance.impact === 'medium' ? 'default' : 'outline'}
                            className="capitalize"
                          >
                            {variance.impact}
                          </Badge>
                        </TableCell>
                        <TableCell className="max-w-xs truncate">
                          {variance.reason}
                        </TableCell>
                        <TableCell>
                          {variance.delayDays > 0 ? `${variance.delayDays} days` : 'None'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <ClipboardList className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="font-medium text-lg">No variance data available</h3>
                  <p className="text-muted-foreground max-w-md">
                    There are no variances recorded for the selected time period and filters.
                    Try adjusting your filters or selecting a different date range.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}