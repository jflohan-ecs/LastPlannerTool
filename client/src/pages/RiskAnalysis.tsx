import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Loader2, AlertCircle, BarChart } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { CustomProgress } from '@/components/ui/custom-progress';
import RiskAnalysisCard from '@/components/ai/RiskAnalysisCard';
import { analyzeProjectRisks } from '@/lib/aiService';
import { Project } from '@shared/schema';

export default function RiskAnalysis() {
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  
  // Fetch projects
  const { data: projects, isLoading: isLoadingProjects, error: projectsError } = useQuery({
    queryKey: ['/api/projects'],
  });
  
  // Setup mutation for risk analysis
  const {
    mutate: analyzeRisks,
    isPending: isAnalyzing,
    data: analysisResult,
    error: analysisError,
    reset: resetAnalysis
  } = useMutation({
    mutationFn: async (projectId: number) => {
      return await analyzeProjectRisks(projectId);
    },
    onError: (error) => {
      console.error('Error analyzing risks:', error);
    }
  });
  
  // Handle project selection
  const handleProjectChange = (value: string) => {
    const projectId = parseInt(value);
    setSelectedProjectId(projectId);
    // Reset previous analysis results
    resetAnalysis();
  };
  
  // Handle analyze button click
  const handleAnalyzeClick = () => {
    if (selectedProjectId) {
      analyzeRisks(selectedProjectId);
    }
  };
  
  // Loading state while fetching projects
  if (isLoadingProjects) {
    return (
      <div className="container mx-auto py-10 flex justify-center items-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  // Error state if projects couldn't be loaded
  if (projectsError) {
    return (
      <div className="container mx-auto py-10">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>
            Failed to load projects. Please try again later.
          </AlertDescription>
        </Alert>
      </div>
    );
  }
  
  // Function to get color based on risk score
  const getRiskColor = (score: number) => {
    const percent = score * 100;
    if (percent >= 70) return "text-destructive";
    if (percent >= 40) return "text-orange-500";
    return "text-green-600";
  };
  
  return (
    <div className="container mx-auto py-6 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">AI Risk Analysis</h1>
        <p className="text-muted-foreground mt-2">
          Use AI to analyze and identify risks across your project tasks.
        </p>
      </div>
      
      <Separator />
      
      <Card>
        <CardHeader>
          <CardTitle>Generate Risk Analysis</CardTitle>
          <CardDescription>
            Select a project to analyze for potential risks.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
              <div className="md:col-span-3 space-y-2">
                <Label htmlFor="project">Project</Label>
                <Select onValueChange={handleProjectChange}>
                  <SelectTrigger id="project">
                    <SelectValue placeholder="Select a project" />
                  </SelectTrigger>
                  <SelectContent>
                    {(projects || []).map((project: Project) => (
                      <SelectItem key={project.id} value={project.id.toString()}>
                        {project.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button 
                onClick={handleAnalyzeClick} 
                disabled={!selectedProjectId || isAnalyzing}
                className="w-full"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <BarChart className="mr-2 h-4 w-4" />
                    Analyze Risks
                  </>
                )}
              </Button>
            </div>
            
            {analysisError && (
              <Alert variant="destructive" className="mt-4">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>
                  Failed to analyze risks. Please try again.
                </AlertDescription>
              </Alert>
            )}
          </div>
        </CardContent>
      </Card>
      
      {analysisResult && (
        <>
          <div className="my-6">
            <h2 className="text-2xl font-bold">Risk Analysis Results</h2>
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-stretch mt-3 gap-6">
              <div className="w-full lg:w-2/3">
                <Card className="h-full">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Project Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{analysisResult.summary}</p>
                    
                    {analysisResult.risks.length > 0 && (
                      <div className="mt-6">
                        <h3 className="text-sm font-medium mb-3">Risk Distribution</h3>
                        <div className="space-y-3">
                          {(() => {
                            // Calculate risk severity counts
                            const highRisks = analysisResult.risks.filter(risk => risk.riskScore >= 0.7).length;
                            const mediumRisks = analysisResult.risks.filter(risk => risk.riskScore >= 0.4 && risk.riskScore < 0.7).length;
                            const lowRisks = analysisResult.risks.filter(risk => risk.riskScore < 0.4).length;
                            const totalRisks = analysisResult.risks.length;
                            
                            return (
                              <>
                                <div className="space-y-1">
                                  <div className="flex justify-between text-xs">
                                    <span className="flex items-center">
                                      <span className="h-2 w-2 rounded-full bg-red-500 mr-1.5"></span>
                                      High Risk
                                    </span>
                                    <span className="font-medium">{highRisks} ({Math.round((highRisks / totalRisks) * 100)}%)</span>
                                  </div>
                                  <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                                    <div 
                                      className="bg-red-500 h-full transition-all duration-300"
                                      style={{ width: `${(highRisks / totalRisks) * 100}%` }}
                                    ></div>
                                  </div>
                                </div>
                                
                                <div className="space-y-1">
                                  <div className="flex justify-between text-xs">
                                    <span className="flex items-center">
                                      <span className="h-2 w-2 rounded-full bg-orange-500 mr-1.5"></span>
                                      Medium Risk
                                    </span>
                                    <span className="font-medium">{mediumRisks} ({Math.round((mediumRisks / totalRisks) * 100)}%)</span>
                                  </div>
                                  <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                                    <div 
                                      className="bg-orange-500 h-full transition-all duration-300"
                                      style={{ width: `${(mediumRisks / totalRisks) * 100}%` }}
                                    ></div>
                                  </div>
                                </div>
                                
                                <div className="space-y-1">
                                  <div className="flex justify-between text-xs">
                                    <span className="flex items-center">
                                      <span className="h-2 w-2 rounded-full bg-green-500 mr-1.5"></span>
                                      Low Risk
                                    </span>
                                    <span className="font-medium">{lowRisks} ({Math.round((lowRisks / totalRisks) * 100)}%)</span>
                                  </div>
                                  <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                                    <div 
                                      className="bg-green-500 h-full transition-all duration-300"
                                      style={{ width: `${(lowRisks / totalRisks) * 100}%` }}
                                    ></div>
                                  </div>
                                </div>
                              </>
                            );
                          })()}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
              
              <div className="w-full lg:w-1/3">
                <Card className="h-full bg-muted/50">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Overall Project Risk</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-col items-center justify-center h-full">
                      <div className="inline-flex items-center justify-center bg-background rounded-full p-4 h-36 w-36 shadow-sm mb-6">
                        <div className="flex flex-col items-center">
                          <span className={`text-3xl font-bold ${getRiskColor(analysisResult.overallRiskScore)}`}>
                            {Math.round(analysisResult.overallRiskScore * 100)}%
                          </span>
                          <span className="text-xs text-muted-foreground mt-1">Risk Score</span>
                        </div>
                      </div>
                      
                      <div className="w-full space-y-3">
                        <CustomProgress 
                          value={analysisResult.overallRiskScore * 100} 
                          className="h-3" 
                          indicatorClassName={
                            analysisResult.overallRiskScore >= 0.7 ? "bg-destructive" : 
                            analysisResult.overallRiskScore >= 0.4 ? "bg-orange-500" : 
                            "bg-green-500"
                          }
                        />
                        
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Low Risk</span>
                          <span>Medium Risk</span>
                          <span>High Risk</span>
                        </div>
                        
                        <div className="mt-2 text-center text-sm">
                          {analysisResult.overallRiskScore >= 0.7 ? (
                            <p className="text-destructive font-medium">Immediate action required</p>
                          ) : analysisResult.overallRiskScore >= 0.4 ? (
                            <p className="text-orange-500 font-medium">Monitor risks closely</p>
                          ) : (
                            <p className="text-green-600 font-medium">Project on track</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {analysisResult.risks.map((risk, index) => (
              <RiskAnalysisCard key={index} risk={risk} />
            ))}
          </div>
          
          {analysisResult.risks.length === 0 && (
            <Card className="bg-muted">
              <CardContent className="pt-6">
                <div className="text-center py-8">
                  <h3 className="text-lg font-medium">No significant risks identified</h3>
                  <p className="text-muted-foreground mt-2">
                    The AI analysis found no significant risks for this project.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}