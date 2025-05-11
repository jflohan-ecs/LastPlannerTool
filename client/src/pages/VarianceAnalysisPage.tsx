import { useState } from 'react';
import { useParams } from 'wouter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import VarianceAnalysis from '@/components/reports/VarianceAnalysis';

export default function VarianceAnalysisPage() {
  const { projectId } = useParams();
  const [timeframe, setTimeframe] = useState<'week' | 'month' | 'custom'>('week');
  
  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Variance Analysis</h1>
          <p className="text-muted-foreground">
            Analyze patterns and trends in task variances to improve future planning
          </p>
        </div>
      </div>

      <Tabs defaultValue={timeframe} onValueChange={(value) => setTimeframe(value as any)}>
        <TabsList>
          <TabsTrigger value="week">This Week</TabsTrigger>
          <TabsTrigger value="month">This Month</TabsTrigger>
          <TabsTrigger value="custom">Custom Range</TabsTrigger>
        </TabsList>
      </Tabs>

      <VarianceAnalysis 
        projectId={projectId ? parseInt(projectId) : undefined}
        timeframe={timeframe}
      />
    </div>
  );
}