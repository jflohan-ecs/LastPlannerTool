import React, { useState } from 'react';
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useDashboard } from "@/contexts/DashboardContext";
import { 
  AreaChart, 
  Area, 
  LineChart, 
  Line,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  ReferenceLine,
  ComposedChart,
  Bar,
  Brush,
  Label
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from '@/components/ui/button';
import { Clock, CalendarIcon, TrendingUp, BarChart4, LineChart as LineChartIcon } from 'lucide-react';

// Types for progress data
interface ProgressDataPoint {
  date: string;
  planned: number;
  actual: number;
  cumulative: number;
  plannedCumulative: number;
  ppc: number;
}

// Mock data for extended timelines
const generateMonthlyData = (months = 24): ProgressDataPoint[] => {
  // Start date 2 years ago
  const startDate = new Date();
  startDate.setMonth(startDate.getMonth() - months);
  
  let plannedCumulative = 0;
  let cumulative = 0;
  const data: ProgressDataPoint[] = [];
  
  for (let i = 0; i < months; i++) {
    const currentDate = new Date(startDate);
    currentDate.setMonth(startDate.getMonth() + i);
    
    // Generate some realistic data patterns
    // Slower initial progress, faster middle period, then slowing down near end
    let progressFactor = 1;
    if (i < months * 0.3) progressFactor = 0.7; // Slower start
    if (i > months * 0.3 && i < months * 0.7) progressFactor = 1.3; // Faster middle
    if (i > months * 0.7) progressFactor = 0.9; // Slower end
    
    // Planned tasks follows a curve
    const planned = Math.round(20 + 15 * Math.sin(i / 3) + Math.random() * 10);
    
    // Actual completion is affected by the planned amount and progress factor
    // Sometimes over-performing, sometimes under-performing
    const varianceFactor = 0.8 + Math.random() * 0.4; // 0.8 to 1.2
    const actual = Math.max(0, Math.round(planned * progressFactor * varianceFactor));
    
    // Calculate running totals
    plannedCumulative += planned;
    cumulative += actual;
    
    // PPC (Percent Plan Complete)
    const ppc = Math.round((actual / planned) * 100);
    
    data.push({
      date: currentDate.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
      planned,
      actual,
      cumulative,
      plannedCumulative,
      ppc
    });
  }
  
  return data;
};

// Generate quarterly data
const generateQuarterlyData = (quarters = 12): ProgressDataPoint[] => {
  const startDate = new Date();
  startDate.setMonth(startDate.getMonth() - quarters * 3);
  
  let plannedCumulative = 0;
  let cumulative = 0;
  const data: ProgressDataPoint[] = [];
  
  for (let i = 0; i < quarters; i++) {
    const currentDate = new Date(startDate);
    currentDate.setMonth(startDate.getMonth() + i * 3);
    
    const year = currentDate.getFullYear();
    const quarter = Math.floor(currentDate.getMonth() / 3) + 1;
    
    const planned = Math.round(60 + 40 * Math.sin(i / 2) + Math.random() * 20);
    const actual = Math.max(0, Math.round(planned * (0.85 + Math.random() * 0.3)));
    
    plannedCumulative += planned;
    cumulative += actual;
    
    const ppc = Math.round((actual / planned) * 100);
    
    data.push({
      date: `Q${quarter} ${year.toString().slice(2)}`,
      planned,
      actual,
      cumulative,
      plannedCumulative,
      ppc
    });
  }
  
  return data;
};

// Generate yearly data
const generateYearlyData = (years = 5): ProgressDataPoint[] => {
  const startDate = new Date();
  startDate.setFullYear(startDate.getFullYear() - years);
  
  let plannedCumulative = 0;
  let cumulative = 0;
  const data: ProgressDataPoint[] = [];
  
  for (let i = 0; i < years; i++) {
    const currentDate = new Date(startDate);
    currentDate.setFullYear(startDate.getFullYear() + i);
    
    const planned = Math.round(200 + 100 * Math.sin(i) + Math.random() * 50);
    const actual = Math.max(0, Math.round(planned * (0.85 + Math.random() * 0.3)));
    
    plannedCumulative += planned;
    cumulative += actual;
    
    const ppc = Math.round((actual / planned) * 100);
    
    data.push({
      date: currentDate.getFullYear().toString(),
      planned,
      actual,
      cumulative,
      plannedCumulative,
      ppc
    });
  }
  
  return data;
};

export default function ProjectProgressChart() {
  const [timespan, setTimespan] = useState<'monthly' | 'quarterly' | 'yearly'>('monthly');
  const [chartType, setChartType] = useState<'area' | 'bar' | 'line'>('area');
  const [displayMetric, setDisplayMetric] = useState<'incremental' | 'cumulative'>('cumulative');
  const [dataRange, setDataRange] = useState<string>('all');
  
  const { selectedProjectId } = useDashboard();
  
  // Fetch all projects
  const { data: projects } = useQuery({
    queryKey: ['/api/projects'],
    queryFn: () => apiRequest('GET', '/api/projects').then(res => res.json())
  });
  
  // Fetch tasks for the selected project or all projects
  const { data: tasks } = useQuery({
    queryKey: selectedProjectId ? ['/api/projects', selectedProjectId, 'tasks'] : ['/api/tasks'],
    queryFn: () => {
      if (selectedProjectId) {
        return apiRequest('GET', `/api/projects/${selectedProjectId}/tasks`).then(res => res.json());
      } else {
        // For "All Projects", we need to fetch tasks for each project
        return Promise.all(
          (projects || []).map((project: any) =>
            apiRequest('GET', `/api/projects/${project.id}/tasks`).then(res => res.json())
          )
        ).then(results => results.flat());
      }
    },
    enabled: !selectedProjectId || !!selectedProjectId
  });
  
  // Generate progress data from real tasks
  const generateRealProgressData = (): ProgressDataPoint[] => {
    if (!tasks || tasks.length === 0) {
      // Show current date with zero values when no tasks exist
      return [{
        date: new Date().toLocaleDateString('en-GB', { month: 'short', day: '2-digit' }),
        planned: 0,
        actual: 0,
        cumulative: 0,
        plannedCumulative: 0,
        ppc: 0
      }];
    }
    
    // Group tasks by their planned end dates to build timeline
    const tasksByDate = tasks.reduce((acc: any, task: any) => {
      const date = task.plannedEnd ? new Date(task.plannedEnd).toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
      if (!acc[date]) acc[date] = { planned: 0, completed: 0 };
      acc[date].planned += 1;
      if (task.status === 'completed') acc[date].completed += 1;
      return acc;
    }, {});
    
    // Convert to timeline format
    const sortedDates = Object.keys(tasksByDate).sort();
    let cumulativePlanned = 0;
    let cumulativeCompleted = 0;
    
    return sortedDates.map(date => {
      const dayData = tasksByDate[date];
      cumulativePlanned += dayData.planned;
      cumulativeCompleted += dayData.completed;
      
      return {
        date: new Date(date).toLocaleDateString('en-GB', { month: 'short', day: '2-digit' }),
        planned: dayData.planned,
        actual: dayData.completed,
        cumulative: cumulativeCompleted,
        plannedCumulative: cumulativePlanned,
        ppc: dayData.planned > 0 ? Math.round((dayData.completed / dayData.planned) * 100) : 0
      };
    });
  };
  
  const allData = generateRealProgressData();
  
  // Filter data based on selected range
  const getFilteredData = () => {
    if (dataRange === 'all') return allData;
    
    const rangeSize = parseInt(dataRange, 10);
    if (!isNaN(rangeSize)) {
      return allData.slice(-rangeSize);
    }
    
    return allData;
  };
  
  const data = getFilteredData();
  
  // Get selected project name for display
  const selectedProject = selectedProjectId ? projects?.find((p: any) => p.id.toString() === selectedProjectId) : null;
  const projectDisplayName = selectedProject ? selectedProject.name : "All Projects";
  
  // Calculate project metrics
  const totalPlanned = allData.reduce((sum, item) => sum + item.planned, 0);
  const totalCompleted = allData.reduce((sum, item) => sum + item.actual, 0);
  const averagePPC = Math.round(allData.reduce((sum, item) => sum + item.ppc, 0) / allData.length);
  
  // Calculate average completion rate (tasks per period)
  const avgCompletionRate = Math.round(totalCompleted / allData.length);
  
  // Calculate estimated completion date based on completion rate and remaining work
  // (For a realistic project with 1000 total tasks)
  const remainingWork = Math.max(0, 1000 - totalCompleted);
  const periodsRemaining = Math.ceil(remainingWork / avgCompletionRate);
  
  let estimatedCompletionDate = "N/A";
  if (periodsRemaining > 0) {
    const now = new Date();
    switch (timespan) {
      case 'monthly':
        now.setMonth(now.getMonth() + periodsRemaining);
        estimatedCompletionDate = now.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        break;
      case 'quarterly':
        now.setMonth(now.getMonth() + periodsRemaining * 3);
        estimatedCompletionDate = now.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        break;
      case 'yearly':
        now.setFullYear(now.getFullYear() + periodsRemaining);
        estimatedCompletionDate = now.getFullYear().toString();
        break;
    }
  }
  
  // Custom tooltip formatter
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border rounded shadow-sm">
          <p className="font-medium text-sm">{label}</p>
          <div className="text-xs space-y-1">
            {payload.map((entry: any, index: number) => (
              <p key={index} style={{ color: entry.color }}>
                {entry.name}: {entry.value} {entry.name.includes('Cumulative') ? 'tasks total' : 'tasks'}
              </p>
            ))}
            {displayMetric === 'incremental' && payload.find((p: any) => p.name === 'Planned') && payload.find((p: any) => p.name === 'Actual') && (
              <p className="text-gray-600 font-medium">
                PPC: {Math.round((payload.find((p: any) => p.name === 'Actual').value / payload.find((p: any) => p.name === 'Planned').value) * 100)}%
              </p>
            )}
          </div>
        </div>
      );
    }
    return null;
  };
  
  // Generate chart component based on selected options
  const renderChart = () => {
    const isIncremental = displayMetric === 'incremental';
    
    // Define chart components for each type
    const renderArea = () => (
      <AreaChart
        data={data}
        margin={{ top: 10, right: 30, left: 0, bottom: 30 }}
      >
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis 
          dataKey="date" 
          tick={{ fontSize: 12 }}
          height={50}
        />
        <YAxis tick={{ fontSize: 12 }} />
        <Tooltip content={<CustomTooltip />} />
        <Legend />
        {isIncremental ? (
          <>
            <Area 
              type="monotone" 
              dataKey="planned" 
              name="Planned" 
              fill="#4f46e5" 
              fillOpacity={0.2} 
              stroke="#4f46e5" 
              activeDot={{ r: 6 }} 
            />
            <Area 
              type="monotone" 
              dataKey="actual" 
              name="Actual" 
              fill="#10b981" 
              fillOpacity={0.2} 
              stroke="#10b981" 
              activeDot={{ r: 6 }} 
            />
          </>
        ) : (
          <>
            <Area 
              type="monotone" 
              dataKey="plannedCumulative" 
              name="Planned Cumulative" 
              fill="#4f46e5" 
              fillOpacity={0.2} 
              stroke="#4f46e5" 
              activeDot={{ r: 6 }} 
            />
            <Area 
              type="monotone" 
              dataKey="cumulative" 
              name="Actual Cumulative" 
              fill="#10b981" 
              fillOpacity={0.2} 
              stroke="#10b981" 
              activeDot={{ r: 6 }} 
            />
          </>
        )}
        {data.length > 12 && (
          <Brush 
            dataKey="date" 
            height={30} 
            stroke="#8884d8" 
            startIndex={Math.max(0, data.length - 12)} 
          />
        )}
      </AreaChart>
    );
    
    const renderBar = () => (
      <ComposedChart
        data={data}
        margin={{ top: 10, right: 30, left: 0, bottom: 30 }}
      >
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis 
          dataKey="date" 
          tick={{ fontSize: 12 }}
          height={50}
        />
        <YAxis 
          tick={{ fontSize: 12 }}
          yAxisId="left"
        />
        {isIncremental ? (
          <YAxis 
            tick={{ fontSize: 12 }}
            yAxisId="right"
            orientation="right"
            domain={[0, 100]}
          >
            <Label 
              value="PPC %" 
              angle={90} 
              position="insideRight" 
              style={{ textAnchor: 'middle', fill: '#888', fontSize: '12px' }}
            />
          </YAxis>
        ) : null}
        <Tooltip content={<CustomTooltip />} />
        <Legend />
        {isIncremental ? (
          <>
            <Bar 
              yAxisId="left" 
              dataKey="planned" 
              name="Planned" 
              fill="#4f46e5" 
              fillOpacity={0.7} 
              barSize={20}
            />
            <Bar 
              yAxisId="left" 
              dataKey="actual" 
              name="Actual" 
              fill="#10b981" 
              fillOpacity={0.7} 
              barSize={20}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="ppc"
              name="PPC %"
              stroke="#f59e0b"
              strokeWidth={2}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
          </>
        ) : (
          <>
            <Bar 
              yAxisId="left" 
              dataKey="plannedCumulative" 
              name="Planned Cumulative" 
              fill="#4f46e5" 
              fillOpacity={0.7} 
              barSize={20}
            />
            <Bar 
              yAxisId="left" 
              dataKey="cumulative" 
              name="Actual Cumulative" 
              fill="#10b981" 
              fillOpacity={0.7} 
              barSize={20}
            />
          </>
        )}
        {data.length > 12 && (
          <Brush 
            dataKey="date" 
            height={30} 
            stroke="#8884d8" 
            startIndex={Math.max(0, data.length - 12)} 
          />
        )}
      </ComposedChart>
    );
    
    const renderLine = () => (
      <LineChart
        data={data}
        margin={{ top: 10, right: 30, left: 0, bottom: 30 }}
      >
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis 
          dataKey="date" 
          tick={{ fontSize: 12 }}
          height={50}
        />
        <YAxis tick={{ fontSize: 12 }} />
        <Tooltip content={<CustomTooltip />} />
        <Legend />
        {isIncremental ? (
          <>
            <Line 
              type="monotone" 
              dataKey="planned" 
              name="Planned" 
              stroke="#4f46e5" 
              strokeWidth={2}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
            <Line 
              type="monotone" 
              dataKey="actual" 
              name="Actual" 
              stroke="#10b981" 
              strokeWidth={2}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
          </>
        ) : (
          <>
            <Line 
              type="monotone" 
              dataKey="plannedCumulative" 
              name="Planned Cumulative" 
              stroke="#4f46e5" 
              strokeWidth={2}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
            <Line 
              type="monotone" 
              dataKey="cumulative" 
              name="Actual Cumulative" 
              stroke="#10b981" 
              strokeWidth={2}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
          </>
        )}
        {data.length > 12 && (
          <Brush 
            dataKey="date" 
            height={30} 
            stroke="#8884d8" 
            startIndex={Math.max(0, data.length - 12)} 
          />
        )}
      </LineChart>
    );
    
    // Return the appropriate chart based on type selection
    switch (chartType) {
      case 'area':
        return renderArea();
      case 'bar':
        return renderBar();
      case 'line':
        return renderLine();
      default:
        return renderArea();
    }
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex flex-col space-y-2 md:space-y-0 md:flex-row md:justify-between md:items-center">
          <div>
            <CardTitle>Project Progress Timeline</CardTitle>
            <CardDescription>
              {projectDisplayName} - Long-term progress tracking and projections
            </CardDescription>
          </div>
          
          <div className="flex flex-wrap gap-2">
            <Select value={timespan} onValueChange={(value: 'monthly' | 'quarterly' | 'yearly') => setTimespan(value)}>
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="Timespan" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="monthly">Monthly</SelectItem>
                <SelectItem value="quarterly">Quarterly</SelectItem>
                <SelectItem value="yearly">Yearly</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={displayMetric} onValueChange={(value: 'incremental' | 'cumulative') => setDisplayMetric(value)}>
              <SelectTrigger className="w-[130px]">
                <SelectValue placeholder="Display" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="incremental">Incremental</SelectItem>
                <SelectItem value="cumulative">Cumulative</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={dataRange} onValueChange={setDataRange}>
              <SelectTrigger className="w-[100px]">
                <SelectValue placeholder="Range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Data</SelectItem>
                <SelectItem value="12">Last 12</SelectItem>
                <SelectItem value="6">Last 6</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="chart" className="space-y-4">
          <TabsList className="grid grid-cols-2 max-w-[400px]">
            <TabsTrigger value="chart">Chart View</TabsTrigger>
            <TabsTrigger value="analysis">Analysis</TabsTrigger>
          </TabsList>
          
          <TabsContent value="chart" className="space-y-4">
            <div className="flex justify-center mb-4">
              <div className="flex rounded-md overflow-hidden">
                <Button
                  variant={chartType === 'area' ? 'default' : 'outline'}
                  className="rounded-r-none px-3 py-1 h-8"
                  onClick={() => setChartType('area')}
                  size="sm"
                >
                  <TrendingUp className="h-4 w-4 mr-1" />
                  Area
                </Button>
                <Button
                  variant={chartType === 'bar' ? 'default' : 'outline'}
                  className="rounded-none px-3 py-1 h-8"
                  onClick={() => setChartType('bar')}
                  size="sm"
                >
                  <BarChart4 className="h-4 w-4 mr-1" />
                  Bar
                </Button>
                <Button
                  variant={chartType === 'line' ? 'default' : 'outline'}
                  className="rounded-l-none px-3 py-1 h-8"
                  onClick={() => setChartType('line')}
                  size="sm"
                >
                  <LineChartIcon className="h-4 w-4 mr-1" />
                  Line
                </Button>
              </div>
            </div>
            
            <div className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                {renderChart()}
              </ResponsiveContainer>
            </div>
            
            <p className="text-sm text-gray-500 text-center mt-2">
              {displayMetric === 'cumulative' 
                ? "Showing cumulative task completion over time" 
                : "Showing planned vs. actual tasks per period"}
            </p>
            
          </TabsContent>
          
          <TabsContent value="analysis">
            <div className="space-y-6">
              {/* Progress summary cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg text-center">
                  <div className="flex flex-col items-center">
                    <div className="mb-1 text-blue-600">
                      <CalendarIcon className="h-5 w-5" />
                    </div>
                    <p className="text-sm text-blue-800 font-medium">Overall Progress</p>
                    <p className="text-2xl font-bold text-blue-900">
                      {Math.round((totalCompleted / 1000) * 100)}%
                    </p>
                    <p className="text-xs text-blue-700">
                      {totalCompleted} of 1000 tasks
                    </p>
                  </div>
                </div>
                
                <div className="bg-green-50 p-4 rounded-lg text-center">
                  <div className="flex flex-col items-center">
                    <div className="mb-1 text-green-600">
                      <TrendingUp className="h-5 w-5" />
                    </div>
                    <p className="text-sm text-green-800 font-medium">Average PPC</p>
                    <p className="text-2xl font-bold text-green-900">
                      {averagePPC}%
                    </p>
                    <p className="text-xs text-green-700">
                      Plan reliability
                    </p>
                  </div>
                </div>
                
                <div className="bg-purple-50 p-4 rounded-lg text-center">
                  <div className="flex flex-col items-center">
                    <div className="mb-1 text-purple-600">
                      <Clock className="h-5 w-5" />
                    </div>
                    <p className="text-sm text-purple-800 font-medium">Est. Completion</p>
                    <p className="text-2xl font-bold text-purple-900">
                      {estimatedCompletionDate}
                    </p>
                    <p className="text-xs text-purple-700">
                      At current pace
                    </p>
                  </div>
                </div>
                
                <div className="bg-amber-50 p-4 rounded-lg text-center">
                  <div className="flex flex-col items-center">
                    <div className="mb-1 text-amber-600">
                      <BarChart4 className="h-5 w-5" />
                    </div>
                    <p className="text-sm text-amber-800 font-medium">Avg. Completion</p>
                    <p className="text-2xl font-bold text-amber-900">
                      {avgCompletionRate}
                    </p>
                    <p className="text-xs text-amber-700">
                      Tasks per {timespan === 'monthly' ? 'month' : timespan === 'quarterly' ? 'quarter' : 'year'}
                    </p>
                  </div>
                </div>
              </div>
              
              {/* Progress details */}
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="performance">
                  <AccordionTrigger>
                    <span className="text-sm font-medium">Performance Analysis</span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="text-sm space-y-2 px-1">
                      <p className="font-medium">Current Performance Metrics:</p>
                      <ul className="list-disc pl-5 space-y-1">
                        <li>
                          <span className="font-medium">Velocity:</span> {avgCompletionRate} tasks per {timespan.slice(0, -2)}
                        </li>
                        <li>
                          <span className="font-medium">Recent trend:</span> {data.length >= 3 && (
                            data[data.length-1].actual > data[data.length-3].actual ? 'Improving ↑' : 'Declining ↓'
                          )}
                        </li>
                        <li>
                          <span className="font-medium">Variance to plan:</span> {totalCompleted > totalPlanned ? '+' : ''}{totalCompleted - totalPlanned} tasks ({Math.round((totalCompleted / totalPlanned) * 100)}% of planned)
                        </li>
                      </ul>
                    </div>
                  </AccordionContent>
                </AccordionItem>
                
                <AccordionItem value="projections">
                  <AccordionTrigger>
                    <span className="text-sm font-medium">Project Projections</span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="text-sm space-y-2 px-1">
                      <p className="font-medium">Completion Forecasts:</p>
                      <ul className="list-disc pl-5 space-y-1">
                        <li>
                          <span className="font-medium">Based on current pace:</span> {estimatedCompletionDate}
                        </li>
                        <li>
                          <span className="font-medium">Based on best period pace:</span> {(() => {
                            const bestPace = Math.max(...data.map(d => d.actual));
                            const bestPeriodsRemaining = Math.ceil(remainingWork / bestPace);
                            const now = new Date();
                            
                            switch (timespan) {
                              case 'monthly':
                                now.setMonth(now.getMonth() + bestPeriodsRemaining);
                                return now.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
                              case 'quarterly':
                                now.setMonth(now.getMonth() + bestPeriodsRemaining * 3);
                                return now.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
                              case 'yearly':
                                now.setFullYear(now.getFullYear() + bestPeriodsRemaining);
                                return now.getFullYear().toString();
                            }
                          })()}
                        </li>
                        <li>
                          <span className="font-medium">Remaining work:</span> {remainingWork} tasks (~{Math.round(remainingWork / avgCompletionRate)} {timespan.slice(0, -2)}s at current pace)
                        </li>
                      </ul>
                    </div>
                  </AccordionContent>
                </AccordionItem>
                
                <AccordionItem value="detailed">
                  <AccordionTrigger>
                    <span className="text-sm font-medium">Detailed Timeline Data</span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead className="text-xs uppercase bg-gray-50">
                          <tr>
                            <th className="px-4 py-2">Period</th>
                            <th className="px-4 py-2">Planned</th>
                            <th className="px-4 py-2">Actual</th>
                            <th className="px-4 py-2">Variance</th>
                            <th className="px-4 py-2">PPC</th>
                            <th className="px-4 py-2">Cum. Planned</th>
                            <th className="px-4 py-2">Cum. Actual</th>
                          </tr>
                        </thead>
                        <tbody>
                          {data.map((period, index) => (
                            <tr key={index} className="border-b hover:bg-gray-50">
                              <td className="px-4 py-2 font-medium">{period.date}</td>
                              <td className="px-4 py-2">{period.planned}</td>
                              <td className="px-4 py-2">{period.actual}</td>
                              <td className="px-4 py-2">
                                <span className={period.actual >= period.planned ? 'text-green-600' : 'text-red-600'}>
                                  {period.actual >= period.planned ? '+' : ''}{period.actual - period.planned}
                                </span>
                              </td>
                              <td className="px-4 py-2">
                                <span className={
                                  period.ppc >= 90 ? 'text-green-600' : 
                                  period.ppc >= 75 ? 'text-amber-600' : 
                                  'text-red-600'
                                }>
                                  {period.ppc}%
                                </span>
                              </td>
                              <td className="px-4 py-2">{period.plannedCumulative}</td>
                              <td className="px-4 py-2">{period.cumulative}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}