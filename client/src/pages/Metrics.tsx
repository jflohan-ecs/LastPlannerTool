import { useState } from "react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import { Download, Calendar, Filter, ChevronDown, BarChart2, PieChart as PieChartIcon, TrendingUp, ArrowDown, ArrowUp, ChevronRight, ExternalLink } from "lucide-react";

// Mock data for PPC (Percent Plan Complete) metrics
const ppcData = [
  { week: "Week 1", ppc: 78, target: 85 },
  { week: "Week 2", ppc: 82, target: 85 },
  { week: "Week 3", ppc: 86, target: 85 },
  { week: "Week 4", ppc: 75, target: 85 },
  { week: "Week 5", ppc: 88, target: 85 },
  { week: "Week 6", ppc: 92, target: 85 },
  { week: "Week 7", ppc: 87, target: 85 },
  { week: "Week 8", ppc: 91, target: 85 },
];

// Mock data for Constraints by Type
const constraintTypeData = [
  { name: "Labour", value: 35 },
  { name: "Material", value: 25 },
  { name: "Design", value: 15 },
  { name: "Permits", value: 10 },
  { name: "Predecessor", value: 15 },
];

// Mock data for Constraints by Status
const constraintStatusData = [
  { name: "Resolved", value: 45 },
  { name: "In Progress", value: 35 },
  { name: "Blocked", value: 20 },
];

// Mock data for Variance Reasons
const varianceReasonData = [
  { reason: "Weather Delays", count: 12 },
  { reason: "Resource Shortage", count: 8 },
  { reason: "Design Changes", count: 15 },
  { reason: "Permit Delays", count: 5 },
  { reason: "Material Delays", count: 10 },
  { reason: "Scope Changes", count: 7 },
];

// Mock data for Make-Ready Trends
const makeReadyData = [
  { week: "Week 1", readyTasks: 12, notReadyTasks: 8 },
  { week: "Week 2", readyTasks: 15, notReadyTasks: 6 },
  { week: "Week 3", readyTasks: 20, notReadyTasks: 5 },
  { week: "Week 4", readyTasks: 18, notReadyTasks: 7 },
  { week: "Week 5", readyTasks: 22, notReadyTasks: 3 },
  { week: "Week 6", readyTasks: 25, notReadyTasks: 2 },
  { week: "Week 7", readyTasks: 24, notReadyTasks: 4 },
  { week: "Week 8", readyTasks: 28, notReadyTasks: 2 },
];

// Colors for charts
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export default function Metrics() {
  const { toast } = useToast();
  const [timeRange, setTimeRange] = useState("last-8-weeks");
  const [projectFilter, setProjectFilter] = useState("all");
  
  // Calculate average PPC
  const averagePPC = Math.round(
    ppcData.reduce((sum, item) => sum + item.ppc, 0) / ppcData.length
  );
  
  // Calculate constraint resolution rate
  const constraintResolutionRate = Math.round(
    (constraintStatusData.find(item => item.name === "Resolved")?.value || 0) /
    constraintStatusData.reduce((sum, item) => sum + item.value, 0) * 100
  );
  
  // Calculate most common variance reason
  const mostCommonVariance = varianceReasonData.reduce(
    (max, item) => (item.count > max.count ? item : max),
    varianceReasonData[0]
  );
  
  // Calculate make-ready improvement
  const firstWeekReadiness = makeReadyData[0].readyTasks / (makeReadyData[0].readyTasks + makeReadyData[0].notReadyTasks) * 100;
  const lastWeekReadiness = makeReadyData[makeReadyData.length - 1].readyTasks / (makeReadyData[makeReadyData.length - 1].readyTasks + makeReadyData[makeReadyData.length - 1].notReadyTasks) * 100;
  const readinessImprovement = Math.round(lastWeekReadiness - firstWeekReadiness);
  
  // Handle export
  const handleExportData = () => {
    toast({
      title: "Export Started",
      description: "Your metrics data is being prepared for export.",
    });
  };
  
  return (
    <div className="container max-w-7xl mx-auto py-6 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Performance Metrics</h1>
          <p className="text-muted-foreground">
            Comprehensive metrics and KPIs for your Last Planner® System implementation.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/advanced-metrics">
            <Button variant="outline" className="flex items-center gap-2">
              <BarChart2 className="h-4 w-4" />
              Advanced Analysis
              <ExternalLink className="h-3 w-3" />
            </Button>
          </Link>
          <Badge variant="outline" className="px-4 py-1">
            Last Planner&reg; System
          </Badge>
        </div>
      </div>
      
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <Calendar className="mr-2 h-4 w-4" />
              <SelectValue placeholder="Select Time Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="last-week">Last Week</SelectItem>
              <SelectItem value="last-4-weeks">Last 4 Weeks</SelectItem>
              <SelectItem value="last-8-weeks">Last 8 Weeks</SelectItem>
              <SelectItem value="last-quarter">Last Quarter</SelectItem>
              <SelectItem value="last-year">Last Year</SelectItem>
              <SelectItem value="custom">Custom Range</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={projectFilter} onValueChange={setProjectFilter}>
            <SelectTrigger className="w-full sm:w-[200px]">
              <Filter className="mr-2 h-4 w-4" />
              <SelectValue placeholder="Filter by Project" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Projects</SelectItem>
              <SelectItem value="project-1">Office Tower Phase 1</SelectItem>
              <SelectItem value="project-2">City Center Expansion</SelectItem>
              <SelectItem value="project-3">Residential Complex</SelectItem>
              <SelectItem value="project-4">Hospital Renovation</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <Button onClick={handleExportData} variant="outline" className="flex items-center gap-2">
          <Download className="h-4 w-4" />
          Export Data
        </Button>
      </div>
      
      {/* Key metrics summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Average PPC</CardDescription>
            <div className="flex justify-between items-center">
              <CardTitle className="text-3xl">{averagePPC}%</CardTitle>
              <Badge variant={averagePPC >= 85 ? "success" : "outline"} className="ml-2">
                {averagePPC >= 85 ? (
                  <ArrowUp className="h-3 w-3 mr-1" />
                ) : (
                  <ArrowDown className="h-3 w-3 mr-1" />
                )}
                vs Target
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">Target: 85%</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Constraint Resolution Rate</CardDescription>
            <div className="flex justify-between items-center">
              <CardTitle className="text-3xl">{constraintResolutionRate}%</CardTitle>
              <Badge variant={constraintResolutionRate >= 60 ? "success" : "outline"} className="ml-2">
                <ArrowUp className="h-3 w-3 mr-1" />
                +5% vs Last Period
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">Total Constraints: {constraintStatusData.reduce((sum, item) => sum + item.value, 0)}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Most Common Variance</CardDescription>
            <div className="flex justify-between items-center">
              <CardTitle className="text-xl truncate">{mostCommonVariance.reason}</CardTitle>
              <Badge variant="destructive" className="ml-2">
                Critical
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">{mostCommonVariance.count} occurrences in this period</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Make-Ready Improvement</CardDescription>
            <div className="flex justify-between items-center">
              <CardTitle className="text-3xl">+{readinessImprovement}%</CardTitle>
              <Badge variant="success" className="ml-2">
                <ArrowUp className="h-3 w-3 mr-1" />
                Trending Up
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">From {Math.round(firstWeekReadiness)}% to {Math.round(lastWeekReadiness)}% task readiness</p>
          </CardContent>
        </Card>
      </div>
      
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <BarChart2 className="h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="ppc" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            PPC Analysis
          </TabsTrigger>
          <TabsTrigger value="constraints" className="flex items-center gap-2">
            <PieChartIcon className="h-4 w-4" />
            Constraints
          </TabsTrigger>
          <TabsTrigger value="make-ready" className="flex items-center gap-2">
            <BarChart2 className="h-4 w-4" />
            Make-Ready
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>PPC Weekly Trend</CardTitle>
                <CardDescription>
                  Weekly Percent Plan Complete (PPC) vs. Target
                </CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={ppcData}
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="week" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="ppc" 
                      name="PPC" 
                      stroke="#8884d8" 
                      activeDot={{ r: 8 }} 
                      strokeWidth={2}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="target" 
                      name="Target" 
                      stroke="#82ca9d" 
                      strokeDasharray="5 5"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Constraints by Type</CardTitle>
                <CardDescription>
                  Distribution of constraints by category
                </CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={constraintTypeData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      fill="#8884d8"
                      paddingAngle={5}
                      dataKey="value"
                      label={({name, percent}) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    >
                      {constraintTypeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Variance Reasons</CardTitle>
                <CardDescription>
                  Most common reasons for plan variance
                </CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={varianceReasonData}
                    layout="vertical"
                    margin={{ top: 5, right: 30, left: 50, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="reason" type="category" width={100} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="count" name="Occurrences" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Make-Ready Trend</CardTitle>
                <CardDescription>
                  Weekly progression of make-ready tasks
                </CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={makeReadyData}
                    margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="week" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Area 
                      type="monotone" 
                      dataKey="readyTasks" 
                      name="Ready Tasks" 
                      stackId="1"
                      stroke="#82ca9d" 
                      fill="#82ca9d" 
                    />
                    <Area 
                      type="monotone" 
                      dataKey="notReadyTasks" 
                      name="Not Ready Tasks" 
                      stackId="1"
                      stroke="#ffc658" 
                      fill="#ffc658" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>Performance Insights</CardTitle>
              <CardDescription>
                Key insights derived from your Last Planner® System metrics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="bg-primary/10 p-2 rounded-full">
                    <TrendingUp className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-medium">PPC Trending Upward</h3>
                    <p className="text-sm text-muted-foreground">
                      Your PPC has shown improvement over the last 4 weeks, indicating better planning reliability.
                      Continue focusing on constraint removal to maintain this trend.
                    </p>
                  </div>
                </div>
                
                <Separator />
                
                <div className="flex items-start gap-3">
                  <div className="bg-destructive/10 p-2 rounded-full">
                    <PieChartIcon className="h-5 w-5 text-destructive" />
                  </div>
                  <div>
                    <h3 className="font-medium">Design Changes Impact Workflow</h3>
                    <p className="text-sm text-muted-foreground">
                      Design changes are your most common variance reason. Consider implementing an earlier
                      design freeze process to minimize disruptions to the workflow.
                    </p>
                  </div>
                </div>
                
                <Separator />
                
                <div className="flex items-start gap-3">
                  <div className="bg-green-500/10 p-2 rounded-full">
                    <BarChart2 className="h-5 w-5 text-green-500" />
                  </div>
                  <div>
                    <h3 className="font-medium">Make-Ready Process Effectiveness</h3>
                    <p className="text-sm text-muted-foreground">
                      Your make-ready process is showing strong improvement, with task readiness increasing by {readinessImprovement}%.
                      This indicates effective constraint identification and removal.
                    </p>
                  </div>
                </div>
                
                <Separator />
                
                <div className="flex items-start gap-3">
                  <div className="bg-blue-500/10 p-2 rounded-full">
                    <ChevronRight className="h-5 w-5 text-blue-500" />
                  </div>
                  <div>
                    <h3 className="font-medium">Recommended Action</h3>
                    <p className="text-sm text-muted-foreground">
                      Focus on resolving labor-related constraints, which make up 35% of your total constraints.
                      Consider conducting a detailed workforce planning session to address resource allocation.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="ppc">
          <Card>
            <CardHeader>
              <CardTitle>Detailed PPC Analysis</CardTitle>
              <CardDescription>
                Comprehensive analysis of Percent Plan Complete metrics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-6">
                This section provides detailed PPC analysis for each project over time.
                Further detailed charts and data would be displayed here.
              </p>
              
              <div className="h-96 bg-slate-100 dark:bg-slate-800 rounded-md flex items-center justify-center">
                <p className="text-muted-foreground">Detailed PPC charts and analysis would be displayed here</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="constraints">
          <Card>
            <CardHeader>
              <CardTitle>Constraint Analysis</CardTitle>
              <CardDescription>
                Detailed analysis of constraints and their resolution
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-6">
                This section provides comprehensive constraint tracking, analysis, and resolution metrics.
                Further detailed charts and data would be displayed here.
              </p>
              
              <div className="h-96 bg-slate-100 dark:bg-slate-800 rounded-md flex items-center justify-center">
                <p className="text-muted-foreground">Detailed constraint analysis would be displayed here</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="make-ready">
          <Card>
            <CardHeader>
              <CardTitle>Make-Ready Process Analytics</CardTitle>
              <CardDescription>
                In-depth analysis of make-ready process efficiency
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-6">
                This section provides detailed analytics on make-ready process performance and task readiness.
                Further detailed charts and data would be displayed here.
              </p>
              
              <div className="h-96 bg-slate-100 dark:bg-slate-800 rounded-md flex items-center justify-center">
                <p className="text-muted-foreground">Detailed make-ready analytics would be displayed here</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}