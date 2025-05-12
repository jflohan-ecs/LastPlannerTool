import { useState } from "react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, Calendar, Filter, ArrowLeft, BarChart2 } from "lucide-react";
import AdvancedVarianceAnalysis from "@/components/dashboard/AdvancedVarianceAnalysis";

export default function AdvancedMetrics() {
  const { toast } = useToast();
  const [timeRange, setTimeRange] = useState("last-8-weeks");
  const [projectFilter, setProjectFilter] = useState("all");
  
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
          <h1 className="text-3xl font-bold tracking-tight">Advanced Metrics Dashboard</h1>
          <p className="text-muted-foreground">
            In-depth variance analysis and performance indicators for Last Planner® System implementation
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/metrics">
            <Button variant="outline" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Standard Metrics
              <BarChart2 className="h-3 w-3" />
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
      
      {/* Advanced Variance Analysis Component */}
      <AdvancedVarianceAnalysis />
    </div>
  );
}