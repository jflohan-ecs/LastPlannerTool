import React, { useState } from 'react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip, 
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LabelList
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Types for variance reasons data
interface VarianceReason {
  name: string;
  value: number;
  color: string;
}

// Mock variance data - would be real data from API in production
const varianceData: VarianceReason[] = [
  { name: 'Labour', value: 18, color: '#4f46e5' },
  { name: 'Material', value: 25, color: '#06b6d4' },
  { name: 'Equipment', value: 12, color: '#0ea5e9' },
  { name: 'Predecessor', value: 35, color: '#8b5cf6' },
  { name: 'Design', value: 20, color: '#d946ef' },
  { name: 'Weather', value: 15, color: '#f43f5e' },
  { name: 'Permits', value: 8, color: '#f59e0b' },
  { name: 'Quality', value: 5, color: '#84cc16' },
];

// Weekly variance data - trend over time
const weeklyVarianceData = [
  { week: 'Week 1', labour: 5, material: 4, predecessor: 8, design: 6, weather: 2, other: 3 },
  { week: 'Week 2', labour: 4, material: 6, predecessor: 5, design: 3, weather: 1, other: 5 },
  { week: 'Week 3', labour: 2, material: 7, predecessor: 9, design: 4, weather: 0, other: 2 },
  { week: 'Week 4', labour: 5, material: 3, predecessor: 6, design: 2, weather: 6, other: 1 },
  { week: 'Week 5', labour: 3, material: 5, predecessor: 4, design: 5, weather: 3, other: 2 },
  { week: 'Week 6', labour: 4, material: 3, predecessor: 7, design: 4, weather: 0, other: 4 },
];

// Bar chart colors
const barColors = {
  labour: '#4f46e5',
  material: '#06b6d4',
  predecessor: '#8b5cf6',
  design: '#d946ef',
  weather: '#f43f5e',
  other: '#f59e0b'
};

export default function VarianceReasonsChart() {
  const [chartType, setChartType] = useState<'pie' | 'bar'>('pie');
  const [periodType, setPeriodType] = useState<string>('all');
  
  // Function to filter data based on selected period
  const getPeriodData = () => {
    // In a real app, this would filter based on API data
    // This is just a mock implementation
    if (periodType === 'last4') {
      return varianceData.map(item => ({
        ...item,
        value: Math.floor(item.value * 0.8) // Simulated recent data
      }));
    }
    return varianceData;
  };
  
  const displayData = getPeriodData();
  
  // Sort data for the bar chart
  const sortedBarData = [...displayData].sort((a, b) => b.value - a.value);
  
  // Custom tooltip for pie chart
  const CustomPieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border rounded shadow-sm">
          <p className="font-medium">{payload[0].name}</p>
          <p style={{ color: payload[0].payload.color }}>
            Count: {payload[0].value} tasks
          </p>
          <p style={{ color: payload[0].payload.color }}>
            {Math.round((payload[0].value / displayData.reduce((sum, item) => sum + item.value, 0)) * 100)}% of total
          </p>
        </div>
      );
    }
    return null;
  };
  
  // Custom tooltip for bar chart
  const CustomBarTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      return (
        <div className="bg-white p-3 border rounded shadow-sm">
          <p className="font-medium">{label}</p>
          <div className="flex items-center">
            <div className="w-3 h-3 rounded-full mr-2" style={{ background: data.color }}></div>
            <p style={{ color: data.color }}>
              Count: {data.value} tasks
            </p>
          </div>
          <p style={{ color: data.color }}>
            {Math.round((data.value / displayData.reduce((sum, item) => sum + item.value, 0)) * 100)}% of total
          </p>
        </div>
      );
    }
    return null;
  };
  
  // Custom tooltip for trend bar chart
  const CustomTrendTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border rounded shadow-sm">
          <p className="font-medium">{label}</p>
          <div className="space-y-1 pt-1">
            {payload.map((entry: any) => (
              <div key={entry.name} className="flex items-center">
                <div 
                  className="w-3 h-3 rounded-full mr-2" 
                  style={{ background: entry.color }}
                ></div>
                <span className="text-xs mr-2">{entry.name}:</span>
                <span className="text-xs font-medium">{entry.value} tasks</span>
              </div>
            ))}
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
            <CardTitle>Reasons for Variance</CardTitle>
            <CardDescription>Analysis of task failure causes</CardDescription>
          </div>
          <div className="flex gap-2">
            <Select value={periodType} onValueChange={setPeriodType}>
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="Period" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Time</SelectItem>
                <SelectItem value="last4">Last 4 Weeks</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="summary" className="space-y-4">
          <TabsList className="grid w-full max-w-[400px] grid-cols-2">
            <TabsTrigger value="summary">Category Summary</TabsTrigger>
            <TabsTrigger value="trends">Weekly Trends</TabsTrigger>
          </TabsList>
          
          <TabsContent value="summary" className="space-y-4">
            <div className="flex justify-center mb-2">
              <div className="flex rounded-md overflow-hidden">
                <Button
                  variant={chartType === 'pie' ? 'default' : 'outline'}
                  className="rounded-r-none"
                  onClick={() => setChartType('pie')}
                >
                  Pie Chart
                </Button>
                <Button
                  variant={chartType === 'bar' ? 'default' : 'outline'}
                  className="rounded-l-none"
                  onClick={() => setChartType('bar')}
                >
                  Bar Chart
                </Button>
              </div>
            </div>
            
            <div className="h-[320px] w-full">
              {chartType === 'pie' ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={displayData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={120}
                      fill="#8884d8"
                      dataKey="value"
                      nameKey="name"
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    >
                      {displayData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomPieTooltip />} />
                    <Legend 
                      layout="horizontal" 
                      verticalAlign="bottom" 
                      align="center" 
                      wrapperStyle={{ fontSize: '12px', paddingTop: '20px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={sortedBarData}
                    layout="vertical"
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                    <XAxis type="number" />
                    <YAxis 
                      dataKey="name" 
                      type="category" 
                      tick={{ fontSize: 12 }}
                      width={80} 
                    />
                    <Tooltip content={<CustomBarTooltip />} />
                    <Bar dataKey="value">
                      {sortedBarData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                      <LabelList dataKey="value" position="right" />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {displayData.slice(0, 4).map((item) => (
                <div key={item.name} className="border rounded-lg p-3 text-center flex flex-col items-center">
                  <div className="flex items-center">
                    <div className="w-3 h-3 rounded-full mr-2" style={{ background: item.color }}></div>
                    <span className="text-sm font-medium">{item.name}</span>
                  </div>
                  <p className="text-lg font-bold mt-1">{item.value}</p>
                  <p className="text-xs text-gray-500">
                    {Math.round((item.value / displayData.reduce((sum, item) => sum + item.value, 0)) * 100)}% of total
                  </p>
                </div>
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="trends" className="space-y-4">
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={weeklyVarianceData}
                  margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
                  barGap={0}
                  barCategoryGap="15%"
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="week" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip content={<CustomTrendTooltip />} />
                  <Legend />
                  <Bar dataKey="labour" stackId="a" fill={barColors.labour} name="Labour" />
                  <Bar dataKey="material" stackId="a" fill={barColors.material} name="Material" />
                  <Bar dataKey="predecessor" stackId="a" fill={barColors.predecessor} name="Predecessor" />
                  <Bar dataKey="design" stackId="a" fill={barColors.design} name="Design" />
                  <Bar dataKey="weather" stackId="a" fill={barColors.weather} name="Weather" />
                  <Bar dataKey="other" stackId="a" fill={barColors.other} name="Other" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            
            <div className="bg-slate-50 rounded-lg p-3">
              <h4 className="text-sm font-medium mb-2">Trend Analysis</h4>
              <p className="text-sm text-gray-600">
                This chart shows how different variance reasons have contributed to missed commitments over time.
                Stacked bars represent the total number of variance incidents per week.
              </p>
              <ul className="text-xs text-gray-600 list-disc pl-4 mt-2 space-y-1">
                <li>Predecessor task delays have been the leading cause of variance</li>
                <li>Material-related issues show improvement over the last three weeks</li>
                <li>Weather impacts were significant in Week 4 but have reduced since</li>
              </ul>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}