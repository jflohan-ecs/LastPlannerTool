import React, { useState } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  Line,
  ComposedChart,
  Label,
  LabelList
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

// Mock data structure for PPC metrics
interface PPCDataPoint {
  period: string;
  planned: number;
  completed: number;
  ppc: number;
}

export default function PPCMetricsChart() {
  const [timeframe, setTimeframe] = useState<'weekly' | 'monthly'>('weekly');
  const [periodRange, setPeriodRange] = useState<string>('last6');
  
  // Mock data - would be fetched from API in production
  const weeklyData: PPCDataPoint[] = [
    { period: 'Week 1', planned: 24, completed: 20, ppc: 83 },
    { period: 'Week 2', planned: 18, completed: 15, ppc: 83 },
    { period: 'Week 3', planned: 22, completed: 20, ppc: 91 },
    { period: 'Week 4', planned: 26, completed: 18, ppc: 69 },
    { period: 'Week 5', planned: 20, completed: 17, ppc: 85 },
    { period: 'Week 6', planned: 24, completed: 22, ppc: 92 },
    { period: 'Week 7', planned: 30, completed: 24, ppc: 80 },
    { period: 'Week 8', planned: 28, completed: 25, ppc: 89 },
    { period: 'Week 9', planned: 32, completed: 26, ppc: 81 },
    { period: 'Week 10', planned: 28, completed: 25, ppc: 89 },
    { period: 'Week 11', planned: 26, completed: 23, ppc: 88 },
    { period: 'Week 12', planned: 30, completed: 27, ppc: 90 },
  ];
  
  const monthlyData: PPCDataPoint[] = [
    { period: 'Jan', planned: 95, completed: 82, ppc: 86 },
    { period: 'Feb', planned: 85, completed: 70, ppc: 82 },
    { period: 'Mar', planned: 105, completed: 94, ppc: 90 },
    { period: 'Apr', planned: 110, completed: 87, ppc: 79 },
    { period: 'May', planned: 102, completed: 93, ppc: 91 },
    { period: 'Jun', planned: 92, completed: 78, ppc: 85 },
  ];
  
  // Function to get appropriate data based on current selections
  const getData = () => {
    const dataSource = timeframe === 'weekly' ? weeklyData : monthlyData;
    
    // Filter based on selected range
    if (periodRange === 'last3') {
      return dataSource.slice(-3);
    } else if (periodRange === 'last6') {
      return dataSource.slice(-6);
    } else if (periodRange === 'last12') {
      return dataSource.slice(-12);
    }
    
    return dataSource;
  };
  
  const displayData = getData();
  
  // Calculate averages
  const averagePPC = Math.round(
    displayData.reduce((sum, item) => sum + item.ppc, 0) / displayData.length
  );
  
  // Custom tooltip formatter
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border rounded shadow-sm">
          <p className="font-medium">{label}</p>
          <div className="text-sm space-y-1">
            <p style={{ color: '#4f46e5' }}>Planned: {payload[0].value} tasks</p>
            <p style={{ color: '#10b981' }}>Completed: {payload[1].value} tasks</p>
            <p style={{ color: '#f59e0b' }}>PPC: {payload[2].value}%</p>
          </div>
        </div>
      );
    }
  
    return null;
  };

  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-2">
          <div>
            <CardTitle>Percent Plan Complete (PPC)</CardTitle>
            <CardDescription>Planned vs. completed tasks and reliability metrics</CardDescription>
          </div>
          <div className="flex gap-2">
            <Select value={timeframe} onValueChange={(value: 'weekly' | 'monthly') => setTimeframe(value)}>
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="Timeframe" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={periodRange} onValueChange={setPeriodRange}>
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="Range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="last3">Last 3</SelectItem>
                <SelectItem value="last6">Last 6</SelectItem>
                <SelectItem value="last12">Last 12</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="chart" className="space-y-4">
          <TabsList className="grid w-full max-w-[400px] grid-cols-2">
            <TabsTrigger value="chart">Chart View</TabsTrigger>
            <TabsTrigger value="summary">Summary</TabsTrigger>
          </TabsList>
          
          <TabsContent value="chart" className="space-y-4">
            <div className="h-[300px] md:h-[350px] w-full mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={displayData}
                  margin={{ top: 20, right: 30, left: 0, bottom: 30 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis 
                    dataKey="period" 
                    tick={{ fontSize: 12 }}
                    tickLine={false}
                  />
                  <YAxis 
                    yAxisId="left" 
                    tick={{ fontSize: 12 }}
                    tickLine={false}
                    axisLine={false}
                  >
                    <Label 
                      value="Tasks" 
                      angle={-90} 
                      position="insideLeft" 
                      style={{ textAnchor: 'middle', fontSize: '12px', fill: '#888' }}
                    />
                  </YAxis>
                  <YAxis 
                    yAxisId="right" 
                    orientation="right" 
                    domain={[0, 100]} 
                    tick={{ fontSize: 12 }}
                    tickLine={false}
                    axisLine={false}
                  >
                    <Label 
                      value="PPC %" 
                      angle={90} 
                      position="insideRight" 
                      style={{ textAnchor: 'middle', fontSize: '12px', fill: '#888' }}
                    />
                  </YAxis>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend 
                    verticalAlign="top" 
                    height={36} 
                    margin={{ top: 0, left: 0, right: 0, bottom: 0 }}
                  />
                  <Bar 
                    yAxisId="left" 
                    dataKey="planned" 
                    fill="#4f46e5" 
                    name="Planned" 
                    barSize={20}
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar 
                    yAxisId="left" 
                    dataKey="completed" 
                    fill="#10b981" 
                    name="Completed" 
                    barSize={20}
                    radius={[4, 4, 0, 0]}
                  />
                  <Line 
                    yAxisId="right" 
                    type="monotone" 
                    dataKey="ppc" 
                    stroke="#f59e0b" 
                    name="PPC %" 
                    strokeWidth={3}
                    dot={{ fill: '#f59e0b', strokeWidth: 2, r: 4 }}
                    activeDot={{ fill: '#f59e0b', strokeWidth: 2, r: 6 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>
          
          <TabsContent value="summary">
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="border rounded-lg p-4 bg-indigo-50 text-center">
                  <p className="text-sm text-indigo-700">Avg. Planned Tasks</p>
                  <p className="text-2xl font-bold text-indigo-700">
                    {Math.round(displayData.reduce((sum, item) => sum + item.planned, 0) / displayData.length)}
                  </p>
                </div>
                <div className="border rounded-lg p-4 bg-green-50 text-center">
                  <p className="text-sm text-green-700">Avg. Completed Tasks</p>
                  <p className="text-2xl font-bold text-green-700">
                    {Math.round(displayData.reduce((sum, item) => sum + item.completed, 0) / displayData.length)}
                  </p>
                </div>
                <div className="border rounded-lg p-4 bg-amber-50 text-center">
                  <p className="text-sm text-amber-700">Average PPC</p>
                  <p className="text-2xl font-bold text-amber-700">{averagePPC}%</p>
                </div>
                <div className="border rounded-lg p-4 bg-sky-50 text-center">
                  <p className="text-sm text-sky-700">Trend</p>
                  <p className="text-2xl font-bold text-sky-700">
                    {displayData[displayData.length - 1].ppc > displayData[0].ppc ? "+↑" : "-↓"}
                  </p>
                </div>
              </div>
              
              <div className="mt-4">
                <h3 className="text-sm font-medium mb-2">Period Analysis</h3>
                <div className="overflow-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2 px-2">Period</th>
                        <th className="text-right py-2 px-2">Planned</th>
                        <th className="text-right py-2 px-2">Completed</th>
                        <th className="text-right py-2 px-2">Variance</th>
                        <th className="text-right py-2 px-2">PPC %</th>
                      </tr>
                    </thead>
                    <tbody>
                      {displayData.map((item, idx) => (
                        <tr key={idx} className="border-b">
                          <td className="py-2 px-2">{item.period}</td>
                          <td className="text-right py-2 px-2">{item.planned}</td>
                          <td className="text-right py-2 px-2">{item.completed}</td>
                          <td className="text-right py-2 px-2">
                            <span className={item.planned - item.completed > 0 ? 'text-red-500' : 'text-green-500'}>
                              {item.planned - item.completed > 0 ? `-${item.planned - item.completed}` : `+${item.completed - item.planned}`}
                            </span>
                          </td>
                          <td className="text-right py-2 px-2 font-medium">
                            <span className={
                              item.ppc >= 85 ? 'text-green-600' : 
                              item.ppc >= 70 ? 'text-amber-600' : 
                              'text-red-600'
                            }>
                              {item.ppc}%
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}