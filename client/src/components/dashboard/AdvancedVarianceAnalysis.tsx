import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area, ScatterChart, Scatter, ZAxis,
  ComposedChart, Rectangle, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from 'recharts';
import { 
  Download, Calendar, Filter, TrendingUp, TrendingDown, ArrowUp, ArrowDown,
  AlertTriangle, CheckCircle, Info, Search, Activity, Clock, ExternalLink
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";

// Types for variance data
interface VarianceData {
  id: number;
  date: string;
  taskName: string;
  category: string;
  subCategory: string;
  impact: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  status: 'open' | 'investigating' | 'resolved' | 'mitigated';
  phaseId: number;
  phaseName: string;
  tradeId: number;
  tradeName: string;
  assignedTo?: string;
  resolutionTime?: number; // in days
  rootCause?: string;
  relatedConstraints?: number[];
}

// Mock data for detailed variance analysis
const varianceDetailsData: VarianceData[] = [
  {
    id: 1,
    date: '2025-04-25',
    taskName: 'Foundation Excavation',
    category: 'Weather',
    subCategory: 'Rain Delay',
    impact: 'high',
    description: 'Heavy rainfall caused excavation work to be postponed for 2 days',
    status: 'resolved',
    phaseId: 1,
    phaseName: 'Foundations',
    tradeId: 3,
    tradeName: 'Excavation',
    assignedTo: 'John Smith',
    resolutionTime: 2,
    rootCause: 'Insufficient drainage system at excavation site',
    relatedConstraints: [3, 7]
  },
  {
    id: 2,
    date: '2025-04-28',
    taskName: 'Concrete Pouring',
    category: 'Material',
    subCategory: 'Delivery Delay',
    impact: 'critical',
    description: 'Concrete truck breakdown delayed delivery by 4 hours, affecting schedule',
    status: 'resolved',
    phaseId: 1,
    phaseName: 'Foundations',
    tradeId: 5,
    tradeName: 'Concrete',
    assignedTo: 'Sarah Johnson',
    resolutionTime: 1,
    rootCause: 'Supplier equipment maintenance issue',
    relatedConstraints: [2]
  },
  {
    id: 3,
    date: '2025-05-02',
    taskName: 'Steel Frame Installation',
    category: 'Labour',
    subCategory: 'Resource Shortage',
    impact: 'high',
    description: 'Steel installation crew was understrength by 3 workers',
    status: 'resolved',
    phaseId: 2,
    phaseName: 'Structure',
    tradeId: 6,
    tradeName: 'Steel',
    assignedTo: 'Mike Chen',
    resolutionTime: 3,
    rootCause: 'Competing project resource allocation',
    relatedConstraints: [4, 8]
  },
  {
    id: 4,
    date: '2025-05-05',
    taskName: 'Electrical Conduit Installation',
    category: 'Design',
    subCategory: 'Design Change',
    impact: 'medium',
    description: 'Late design change required rerouting of main electrical conduits',
    status: 'resolved',
    phaseId: 3,
    phaseName: 'MEP Rough-in',
    tradeId: 8,
    tradeName: 'Electrical',
    assignedTo: 'Emily Wong',
    resolutionTime: 4,
    rootCause: 'Client requirements changed after design finalization',
    relatedConstraints: [12]
  },
  {
    id: 5,
    date: '2025-05-08',
    taskName: 'HVAC Ductwork Installation',
    category: 'Predecessor',
    subCategory: 'Delayed Predecessor',
    impact: 'medium',
    description: 'Ceiling framing not complete in time for ductwork installation',
    status: 'investigating',
    phaseId: 3,
    phaseName: 'MEP Rough-in',
    tradeId: 9,
    tradeName: 'HVAC',
    assignedTo: 'Robert Taylor',
    rootCause: 'Miscommunication between framing and HVAC teams',
    relatedConstraints: [15]
  },
  {
    id: 6,
    date: '2025-05-10',
    taskName: 'Window Installation',
    category: 'Material',
    subCategory: 'Quality Issue',
    impact: 'high',
    description: '12 window units arrived damaged and needed replacement',
    status: 'mitigated',
    phaseId: 4,
    phaseName: 'Envelope',
    tradeId: 11,
    tradeName: 'Glazing',
    assignedTo: 'Alex Martinez',
    resolutionTime: 5,
    rootCause: 'Improper packaging during transport',
    relatedConstraints: [18]
  },
  {
    id: 7,
    date: '2025-05-15',
    taskName: 'Roof Membrane Installation',
    category: 'Weather',
    subCategory: 'Wind Delay',
    impact: 'medium',
    description: 'High winds prevented safe installation of roof membrane',
    status: 'resolved',
    phaseId: 4,
    phaseName: 'Envelope',
    tradeId: 12,
    tradeName: 'Roofing',
    assignedTo: 'Chris Johnson',
    resolutionTime: 2,
    rootCause: 'Seasonal weather pattern',
    relatedConstraints: [22]
  },
  {
    id: 8,
    date: '2025-05-18',
    taskName: 'Interior Framing',
    category: 'Labour',
    subCategory: 'Productivity',
    impact: 'low',
    description: 'Framing crew productivity 15% below expected rate',
    status: 'open',
    phaseId: 5,
    phaseName: 'Interior Rough',
    tradeId: 14,
    tradeName: 'Carpentry',
    assignedTo: 'David Wilson',
    rootCause: 'New crew members requiring training',
    relatedConstraints: [24]
  },
  {
    id: 9,
    date: '2025-05-22',
    taskName: 'Plumbing Fixtures',
    category: 'Design',
    subCategory: 'Specification Error',
    impact: 'medium',
    description: 'Specification for bathroom fixtures inconsistent with plumbing rough-in',
    status: 'resolved',
    phaseId: 6,
    phaseName: 'Interior Finishes',
    tradeId: 15,
    tradeName: 'Plumbing',
    assignedTo: 'Jennifer Lee',
    resolutionTime: 3,
    rootCause: 'Design coordination issue between architectural and plumbing drawings',
    relatedConstraints: [26]
  },
  {
    id: 10,
    date: '2025-05-25',
    taskName: 'Elevator Installation',
    category: 'Permits',
    subCategory: 'Inspection Delay',
    impact: 'critical',
    description: 'Elevator inspector delayed visit by one week',
    status: 'mitigated',
    phaseId: 7,
    phaseName: 'Vertical Transportation',
    tradeId: 18,
    tradeName: 'Elevator',
    assignedTo: 'Mark Rodriguez',
    resolutionTime: 7,
    rootCause: 'Inspector shortage at building department',
    relatedConstraints: [30]
  }
];

// Aggregated trend data (weekly)
const varianceTrendData = [
  { week: 'Week 1', weather: 3, labour: 2, material: 4, design: 1, predecessor: 2, permits: 0, other: 1 },
  { week: 'Week 2', weather: 1, labour: 3, material: 3, design: 2, predecessor: 1, permits: 1, other: 0 },
  { week: 'Week 3', weather: 2, labour: 4, material: 1, design: 3, predecessor: 3, permits: 0, other: 1 },
  { week: 'Week 4', weather: 4, labour: 2, material: 2, design: 1, predecessor: 2, permits: 1, other: 2 },
  { week: 'Week 5', weather: 1, labour: 1, material: 3, design: 4, predecessor: 1, permits: 2, other: 0 },
  { week: 'Week 6', weather: 0, labour: 3, material: 2, design: 2, predecessor: 2, permits: 1, other: 1 },
  { week: 'Week 7', weather: 2, labour: 2, material: 1, design: 1, predecessor: 3, permits: 0, other: 0 },
  { week: 'Week 8', weather: 1, labour: 3, material: 2, design: 2, predecessor: 1, permits: 1, other: 1 },
];

// Impact by category data
const impactByCategoryData = [
  { category: 'Weather', low: 2, medium: 3, high: 6, critical: 1 },
  { category: 'Labour', low: 4, medium: 6, high: 5, critical: 2 },
  { category: 'Material', low: 3, medium: 4, high: 7, critical: 4 },
  { category: 'Design', low: 5, medium: 8, high: 3, critical: 1 },
  { category: 'Predecessor', low: 2, medium: 4, high: 4, critical: 2 },
  { category: 'Permits', low: 1, medium: 2, high: 2, critical: 3 },
  { category: 'Other', low: 3, medium: 1, high: 0, critical: 0 },
];

// Resolution time data
const resolutionTimeData = [
  { category: 'Weather', avgDays: 2.1 },
  { category: 'Labour', avgDays: 3.2 },
  { category: 'Material', avgDays: 2.5 },
  { category: 'Design', avgDays: 4.3 },
  { category: 'Predecessor', avgDays: 1.8 },
  { category: 'Permits', avgDays: 5.2 },
  { category: 'Other', avgDays: 1.5 },
];

// Root cause correlation data
const rootCauseCorrelationData = [
  { name: 'Resource Allocation', value: 25 },
  { name: 'Communication Issues', value: 18 },
  { name: 'Planning Errors', value: 15 },
  { name: 'External Factors', value: 12 },
  { name: 'Quality Control', value: 10 },
  { name: 'Process Failure', value: 8 },
  { name: 'Training Gaps', value: 7 },
  { name: 'Other', value: 5 },
];

// Recurrence rate data
const recurrenceRateData = [
  { category: 'Weather', rate: 15 },
  { category: 'Labour', rate: 40 },
  { category: 'Material', rate: 35 },
  { category: 'Design', rate: 25 },
  { category: 'Predecessor', rate: 30 },
  { category: 'Permits', rate: 10 },
  { category: 'Other', rate: 5 },
];

// Predictive indicators data
const predictiveIndicatorsData = [
  { indicator: 'Staffing Levels < 85%', correlation: 92, category: 'Labour' },
  { indicator: 'Material Orders < 7 Days', correlation: 88, category: 'Material' },
  { indicator: 'Design RFIs > 5 per week', correlation: 85, category: 'Design' },
  { indicator: 'Weather Alert Issued', correlation: 80, category: 'Weather' },
  { indicator: 'Predecessor Tasks Delayed', correlation: 78, category: 'Predecessor' },
  { indicator: 'Inspection Backlog > 10', correlation: 75, category: 'Permits' },
  { indicator: 'Subcontractor Changes', correlation: 70, category: 'Labour' },
  { indicator: 'Late Submittals', correlation: 68, category: 'Material' },
];

// Risk hotspot data (for radar chart)
const riskHotspotData = [
  { subject: 'Structure Phase', A: 90, B: 65, fullMark: 100 },
  { subject: 'MEP Rough-in', A: 75, B: 80, fullMark: 100 },
  { subject: 'Envelope', A: 60, B: 70, fullMark: 100 },
  { subject: 'Interior Rough', A: 85, B: 50, fullMark: 100 },
  { subject: 'Interior Finishes', A: 65, B: 85, fullMark: 100 },
  { subject: 'Site Work', A: 70, B: 60, fullMark: 100 },
];

// Colors for charts
const COLORS: Record<string, string> = {
  weather: '#0088FE',
  labour: '#4f46e5',
  material: '#00C49F',
  design: '#d946ef',
  predecessor: '#8884d8',
  permits: '#f59e0b',
  other: '#82ca9d',
  low: '#10b981',
  medium: '#f59e0b',
  high: '#f97316',
  critical: '#ef4444',
};

const IMPACT_COLORS: Record<string, string> = {
  low: '#10b981',
  medium: '#f59e0b',
  high: '#f97316',
  critical: '#ef4444',
};

const STATUS_COLORS: Record<string, string> = {
  open: '#f97316',
  investigating: '#f59e0b',
  mitigated: '#0ea5e9',
  resolved: '#10b981',
};

interface AdvancedVarianceAnalysisProps {
  projectId?: number;
  timeRangeFilter?: string;
}

// Component for Advanced Variance Analysis
export default function AdvancedVarianceAnalysis({ 
  projectId, 
  timeRangeFilter = "last-8-weeks" 
}: AdvancedVarianceAnalysisProps) {
  const [timeRange, setTimeRange] = useState(timeRangeFilter);
  const [viewMode, setViewMode] = useState("summary");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [impactFilter, setImpactFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  
  // Update time range when prop changes
  useEffect(() => {
    setTimeRange(timeRangeFilter);
  }, [timeRangeFilter]);
  
  // First filter by project if specified
  const projectFilteredData = projectId 
    ? varianceDetailsData.filter(item => item.phaseId % 10 === projectId % 10) // Simple simulation of project filtering
    : varianceDetailsData;
  
  // Then apply user-selected filters
  const filteredVarianceDetails = projectFilteredData.filter(item => {
    const matchesCategory = categoryFilter === 'all' || item.category.toLowerCase() === categoryFilter.toLowerCase();
    const matchesImpact = impactFilter === 'all' || item.impact === impactFilter;
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    const matchesSearch = searchTerm === '' || 
      item.taskName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesCategory && matchesImpact && matchesStatus && matchesSearch;
  });
  
  // Show project ID in title for debugging
  const projectTitle = projectId ? `(Project ${projectId})` : '(All Projects)';
  
  // Calculate variance statistics using project-filtered data
  const totalVariances = projectFilteredData.length;
  const resolvedVariances = projectFilteredData.filter(item => item.status === 'resolved' || item.status === 'mitigated').length;
  const resolutionRate = Math.round((resolvedVariances / totalVariances) * 100);
  
  const criticalVariances = projectFilteredData.filter(item => item.impact === 'critical').length;
  const criticalRate = Math.round((criticalVariances / totalVariances) * 100);
  
  // Calculate most common category
  const categoryCounts = projectFilteredData.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const mostCommonCategory = Object.keys(categoryCounts).length > 0 
    ? Object.keys(categoryCounts).reduce((a, b) => 
        categoryCounts[a] > categoryCounts[b] ? a : b
      )
    : 'None';
  
  // Calculate average resolution time
  const resolvedItems = projectFilteredData.filter(item => item.resolutionTime !== undefined);
  const avgResolutionTime = resolvedItems.length > 0
    ? Math.round(resolvedItems.reduce((sum, item) => sum + (item.resolutionTime || 0), 0) / resolvedItems.length * 10) / 10
    : 0;
  
  // Custom tooltip for charts
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border rounded shadow-sm">
          <p className="font-medium">{label}</p>
          <div className="space-y-1">
            {payload.map((entry: any) => (
              <div key={entry.name} className="flex items-center">
                <div 
                  className="w-3 h-3 rounded-full mr-2" 
                  style={{ background: entry.color }}
                ></div>
                <span className="text-xs mr-2">{entry.name}:</span>
                <span className="text-xs font-medium">{entry.value}</span>
              </div>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">Advanced Variance Analysis {projectTitle}</h2>
          <p className="text-muted-foreground">
            Detailed analysis of work plan variances and root causes
          </p>
        </div>
        
        <div className="flex flex-wrap gap-2 items-center">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[140px]">
              <Calendar className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Time Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="last-month">Last Month</SelectItem>
              <SelectItem value="last-quarter">Last Quarter</SelectItem>
              <SelectItem value="last-8-weeks">Last 8 Weeks</SelectItem>
              <SelectItem value="year-to-date">Year to Date</SelectItem>
            </SelectContent>
          </Select>
          
          <Button variant="outline" size="sm" className="px-3">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>
      
      {/* Summary metrics cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Resolution Rate</CardDescription>
            <div className="flex justify-between items-center">
              <CardTitle className="text-3xl">{resolutionRate}%</CardTitle>
              <Badge variant={resolutionRate >= 75 ? "success" : "outline"} className="ml-2">
                <ArrowUp className="h-3 w-3 mr-1" />
                +5% vs Last Period
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <Progress value={resolutionRate} className="h-2 mt-1" />
            <p className="text-xs text-muted-foreground mt-2">Target: 85%</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Critical Variances</CardDescription>
            <div className="flex justify-between items-center">
              <CardTitle className="text-3xl">{criticalRate}%</CardTitle>
              <Badge variant={criticalRate <= 10 ? "success" : "destructive"} className="ml-2">
                {criticalRate <= 10 ? (
                  <ArrowDown className="h-3 w-3 mr-1" />
                ) : (
                  <ArrowUp className="h-3 w-3 mr-1" />
                )}
                vs 10% Target
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <Progress value={criticalRate} className="h-2 mt-1" 
              style={{backgroundColor: '#fecaca'}}
              color="bg-red-600"
            />
            <p className="text-xs text-muted-foreground mt-2">{criticalVariances} of {totalVariances} variances</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Most Common Category</CardDescription>
            <div className="flex justify-between items-center">
              <CardTitle className="text-xl truncate">{mostCommonCategory}</CardTitle>
              <Badge variant="outline" className="ml-2">
                {categoryCounts[mostCommonCategory]} Instances
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              {Math.round((categoryCounts[mostCommonCategory] / totalVariances) * 100)}% of total variances
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Avg. Resolution Time</CardDescription>
            <div className="flex justify-between items-center">
              <CardTitle className="text-3xl">{avgResolutionTime} days</CardTitle>
              <Badge variant={avgResolutionTime <= 3 ? "success" : "outline"} className="ml-2">
                <Clock className="h-3 w-3 mr-1" />
                Response Time
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">Target: 3 days or less</p>
          </CardContent>
        </Card>
      </div>
      
      {/* View filters & tabs */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <Tabs value={viewMode} onValueChange={setViewMode} className="w-full sm:w-auto">
            <TabsList>
              <TabsTrigger value="summary">Summary</TabsTrigger>
              <TabsTrigger value="trends">Trends</TabsTrigger>
              <TabsTrigger value="details">Details</TabsTrigger>
              <TabsTrigger value="predictive">Predictive</TabsTrigger>
            </TabsList>
          </Tabs>
          
          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            {viewMode === 'details' && (
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <div className="relative flex-1">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search tasks or descriptions"
                    className="pl-8"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
        
        {viewMode === 'details' && (
          <div className="flex flex-wrap gap-3">
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="weather">Weather</SelectItem>
                <SelectItem value="labour">Labour</SelectItem>
                <SelectItem value="material">Material</SelectItem>
                <SelectItem value="design">Design</SelectItem>
                <SelectItem value="predecessor">Predecessor</SelectItem>
                <SelectItem value="permits">Permits</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={impactFilter} onValueChange={setImpactFilter}>
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="Impact" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Impacts</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="investigating">Investigating</SelectItem>
                <SelectItem value="mitigated">Mitigated</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}
      </div>
      
      {/* Tab contents */}
      <div className="mt-4">
        {/* Summary view */}
        {viewMode === 'summary' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Variance by Category</CardTitle>
                <CardDescription>Distribution of variances by category</CardDescription>
              </CardHeader>
              <CardContent className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={Object.entries(categoryCounts).map(([name, value]) => ({ name, value }))}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      fill="#8884d8"
                      paddingAngle={3}
                      dataKey="value"
                      label={({name, percent}) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    >
                      {Object.entries(categoryCounts).map(([name], index) => (
                        <Cell key={`cell-${index}`} fill={
                          name.toLowerCase() === 'weather' ? COLORS.weather :
                          name.toLowerCase() === 'labour' ? COLORS.labour :
                          name.toLowerCase() === 'material' ? COLORS.material :
                          name.toLowerCase() === 'design' ? COLORS.design :
                          name.toLowerCase() === 'predecessor' ? COLORS.predecessor :
                          name.toLowerCase() === 'permits' ? COLORS.permits :
                          COLORS.other
                        } />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Impact by Category</CardTitle>
                <CardDescription>Severity analysis of variances by category</CardDescription>
              </CardHeader>
              <CardContent className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={impactByCategoryData}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="category" />
                    <YAxis />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Bar dataKey="low" stackId="a" name="Low Impact" fill={IMPACT_COLORS.low} />
                    <Bar dataKey="medium" stackId="a" name="Medium Impact" fill={IMPACT_COLORS.medium} />
                    <Bar dataKey="high" stackId="a" name="High Impact" fill={IMPACT_COLORS.high} />
                    <Bar dataKey="critical" stackId="a" name="Critical Impact" fill={IMPACT_COLORS.critical} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Resolution Time by Category</CardTitle>
                <CardDescription>Average days to resolve by variance category</CardDescription>
              </CardHeader>
              <CardContent className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={resolutionTimeData}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                    layout="vertical"
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="category" type="category" width={80} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="avgDays" name="Average Days" fill="#0ea5e9" shape={<Rectangle radius={[0, 4, 4, 0]} />} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Root Cause Analysis</CardTitle>
                <CardDescription>Primary root causes of variances</CardDescription>
              </CardHeader>
              <CardContent className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={rootCauseCorrelationData}
                      cx="50%"
                      cy="50%"
                      innerRadius={0}
                      outerRadius={100}
                      fill="#8884d8"
                      paddingAngle={1}
                      dataKey="value"
                      label={({name, percent}) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    >
                      {rootCauseCorrelationData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[Object.keys(COLORS)[index % Object.keys(COLORS).length]]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        )}
        
        {/* Trends view */}
        {viewMode === 'trends' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Variance Trends by Category</CardTitle>
                <CardDescription>Weekly trends of variances by category</CardDescription>
              </CardHeader>
              <CardContent className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={varianceTrendData}
                    margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="week" />
                    <YAxis />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Area type="monotone" dataKey="weather" stackId="1" name="Weather" fill={COLORS.weather} stroke={COLORS.weather} />
                    <Area type="monotone" dataKey="labour" stackId="1" name="Labour" fill={COLORS.labour} stroke={COLORS.labour} />
                    <Area type="monotone" dataKey="material" stackId="1" name="Material" fill={COLORS.material} stroke={COLORS.material} />
                    <Area type="monotone" dataKey="design" stackId="1" name="Design" fill={COLORS.design} stroke={COLORS.design} />
                    <Area type="monotone" dataKey="predecessor" stackId="1" name="Predecessor" fill={COLORS.predecessor} stroke={COLORS.predecessor} />
                    <Area type="monotone" dataKey="permits" stackId="1" name="Permits" fill={COLORS.permits} stroke={COLORS.permits} />
                    <Area type="monotone" dataKey="other" stackId="1" name="Other" fill={COLORS.other} stroke={COLORS.other} />
                    <Line type="monotone" dataKey="total" name="Total" stroke="#ff7300" activeDot={{ r: 8 }} />
                  </ComposedChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Recurrence Rate by Category</CardTitle>
                <CardDescription>Percentage of recurring variance types</CardDescription>
              </CardHeader>
              <CardContent className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={recurrenceRateData}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                    layout="vertical"
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" unit="%" domain={[0, 100]} />
                    <YAxis dataKey="category" type="category" width={80} />
                    <Tooltip />
                    <Legend />
                    <Bar 
                      dataKey="rate" 
                      name="Recurrence Rate" 
                      shape={<Rectangle radius={[0, 4, 4, 0]} />}
                      isAnimationActive={true}
                    >
                      {recurrenceRateData.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={entry.rate > 30 ? '#ef4444' : entry.rate > 20 ? '#f97316' : '#10b981'} 
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Risk Hotspots by Phase</CardTitle>
                <CardDescription>Current vs historical risk patterns</CardDescription>
              </CardHeader>
              <CardContent className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart outerRadius={120} width={500} height={350} data={riskHotspotData}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="subject" />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} />
                    <Radar name="Current Period" dataKey="A" stroke="#0ea5e9" fill="#0ea5e9" fillOpacity={0.5} />
                    <Radar name="Historical Average" dataKey="B" stroke="#8884d8" fill="#8884d8" fillOpacity={0.3} />
                    <Legend />
                    <Tooltip />
                  </RadarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        )}
        
        {/* Details view */}
        {viewMode === 'details' && (
          <Card>
            <CardHeader>
              <CardTitle>Variance Detail List</CardTitle>
              <CardDescription>
                Showing {filteredVarianceDetails.length} of {varianceDetailsData.length} variance records
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[100px]">Date</TableHead>
                      <TableHead>Task</TableHead>
                      <TableHead className="w-[120px]">Category</TableHead>
                      <TableHead className="w-[100px]">Impact</TableHead>
                      <TableHead className="w-[100px]">Status</TableHead>
                      <TableHead className="w-[100px]">Resolution</TableHead>
                      <TableHead className="w-[120px]">Assigned To</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredVarianceDetails.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">
                          {new Date(item.date).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: '2-digit' })}
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{item.taskName}</div>
                          <div className="text-xs text-muted-foreground truncate max-w-[300px]">{item.description}</div>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant="outline" 
                            className="whitespace-nowrap" 
                            style={{
                              backgroundColor: item.category.toLowerCase() === 'weather' ? `${COLORS.weather}20` : 
                                item.category.toLowerCase() === 'labour' ? `${COLORS.labour}20` : 
                                item.category.toLowerCase() === 'material' ? `${COLORS.material}20` : 
                                item.category.toLowerCase() === 'design' ? `${COLORS.design}20` : 
                                item.category.toLowerCase() === 'predecessor' ? `${COLORS.predecessor}20` : 
                                item.category.toLowerCase() === 'permits' ? `${COLORS.permits}20` : 
                                `${COLORS.other}20`,
                              color: item.category.toLowerCase() === 'weather' ? COLORS.weather : 
                                item.category.toLowerCase() === 'labour' ? COLORS.labour : 
                                item.category.toLowerCase() === 'material' ? COLORS.material : 
                                item.category.toLowerCase() === 'design' ? COLORS.design : 
                                item.category.toLowerCase() === 'predecessor' ? COLORS.predecessor : 
                                item.category.toLowerCase() === 'permits' ? COLORS.permits : 
                                COLORS.other,
                              borderColor: item.category.toLowerCase() === 'weather' ? COLORS.weather : 
                                item.category.toLowerCase() === 'labour' ? COLORS.labour : 
                                item.category.toLowerCase() === 'material' ? COLORS.material : 
                                item.category.toLowerCase() === 'design' ? COLORS.design : 
                                item.category.toLowerCase() === 'predecessor' ? COLORS.predecessor : 
                                item.category.toLowerCase() === 'permits' ? COLORS.permits : 
                                COLORS.other,
                            }}
                          >
                            {item.category}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant="outline" 
                            className={
                              item.impact === 'critical' ? 'bg-red-100 text-red-800 hover:bg-red-200 border-red-200' :
                              item.impact === 'high' ? 'bg-orange-100 text-orange-800 hover:bg-orange-200 border-orange-200' :
                              item.impact === 'medium' ? 'bg-amber-100 text-amber-800 hover:bg-amber-200 border-amber-200' :
                              'bg-green-100 text-green-800 hover:bg-green-200 border-green-200'
                            }
                          >
                            {item.impact.charAt(0).toUpperCase() + item.impact.slice(1)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant="outline" 
                            className={
                              item.status === 'open' ? 'bg-orange-100 text-orange-800 hover:bg-orange-200 border-orange-200' :
                              item.status === 'investigating' ? 'bg-amber-100 text-amber-800 hover:bg-amber-200 border-amber-200' :
                              item.status === 'mitigated' ? 'bg-blue-100 text-blue-800 hover:bg-blue-200 border-blue-200' :
                              'bg-green-100 text-green-800 hover:bg-green-200 border-green-200'
                            }
                          >
                            {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {item.resolutionTime ? `${item.resolutionTime} days` : '-'}
                        </TableCell>
                        <TableCell>
                          {item.assignedTo || '-'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}
        
        {/* Predictive view */}
        {viewMode === 'predictive' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Predictive Indicators</CardTitle>
                <CardDescription>Leading indicators correlated with variance types</CardDescription>
              </CardHeader>
              <CardContent className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={predictiveIndicatorsData}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                    layout="vertical"
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" unit="%" domain={[0, 100]} />
                    <YAxis 
                      dataKey="indicator" 
                      type="category" 
                      width={160} 
                      tick={{ fontSize: 12 }}
                    />
                    <Tooltip />
                    <Legend />
                    <Bar 
                      dataKey="correlation" 
                      name="Correlation Factor" 
                      fill="#8884d8"
                      shape={<Rectangle radius={[0, 4, 4, 0]} />}
                    >
                      {predictiveIndicatorsData.map((entry, index) => {
                        const category = entry.category.toLowerCase();
                        const color = 
                          category === 'weather' ? COLORS.weather : 
                          category === 'labour' ? COLORS.labour : 
                          category === 'material' ? COLORS.material : 
                          category === 'design' ? COLORS.design : 
                          category === 'predecessor' ? COLORS.predecessor : 
                          category === 'permits' ? COLORS.permits : 
                          COLORS.other;
                        
                        return <Cell key={`cell-${index}`} fill={color} />;
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Implementation Recommendations</CardTitle>
                <CardDescription>Data-driven improvement suggestions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="bg-blue-100 p-2 rounded-full mt-0.5">
                      <Activity className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-medium">Implement Staffing Level Alerts</h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        Configure automatic alerts when staffing levels fall below 85% of planned levels,
                        with 48-hour notice to trade partners. This action could prevent up to 40% of 
                        labour-related variances.
                      </p>
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div className="flex items-start gap-3">
                    <div className="bg-amber-100 p-2 rounded-full mt-0.5">
                      <AlertTriangle className="h-5 w-5 text-amber-600" />
                    </div>
                    <div>
                      <h4 className="font-medium">Early Weather Risk Assessment</h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        Deploy 10-day weather forecast integration with automated task risk flagging.
                        Highlighted tasks can be rescheduled before they become variance events.
                      </p>
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div className="flex items-start gap-3">
                    <div className="bg-green-100 p-2 rounded-full mt-0.5">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <h4 className="font-medium">Material Delivery Buffer Strategy</h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        Implement 2-day delivery buffer for critical materials and require
                        24-hour confirmed delivery notifications. Analysis suggests this could
                        reduce material-related variances by up to 35%.
                      </p>
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div className="flex items-start gap-3">
                    <div className="bg-purple-100 p-2 rounded-full mt-0.5">
                      <Info className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <h4 className="font-medium">Design RFI Response Protocol</h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        Establish 48-hour RFI response protocol with escalation path for critical
                        design questions. Data shows this could address 85% of design-related
                        variances before they impact the schedule.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-end border-t p-4">
                <Button variant="outline" className="text-sm">
                  View All Recommendations
                  <ExternalLink className="ml-2 h-4 w-4" />
                </Button>
              </CardFooter>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}