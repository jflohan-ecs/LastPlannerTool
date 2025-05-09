import React, { useState } from 'react';
import { useQuery, useMutation, QueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Loader2, AlertCircle, RotateCw } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import ConstraintPredictionCard from '@/components/ai/ConstraintPredictionCard';
import { predictProjectConstraints } from '@/lib/aiService';
import { queryClient } from '@/lib/queryClient';
import { Project } from '@shared/schema';

export default function ConstraintPrediction() {
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  
  // Fetch projects
  const { data: projects, isLoading: isLoadingProjects, error: projectsError } = useQuery({
    queryKey: ['/api/projects'],
  });
  
  // Setup mutation for constraint prediction
  const {
    mutate: predictConstraints,
    isPending: isPredicting,
    data: predictionResult,
    error: predictionError,
    reset: resetPrediction
  } = useMutation({
    mutationFn: async (projectId: number) => {
      return await predictProjectConstraints(projectId);
    },
    onError: (error) => {
      console.error('Error predicting constraints:', error);
    }
  });
  
  // Handle project selection
  const handleProjectChange = (value: string) => {
    const projectId = parseInt(value);
    setSelectedProjectId(projectId);
    // Reset previous prediction results
    resetPrediction();
  };
  
  // Handle prediction button click
  const handlePredictClick = () => {
    if (selectedProjectId) {
      predictConstraints(selectedProjectId);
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
  
  return (
    <div className="container mx-auto py-6 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">AI Constraint Prediction</h1>
        <p className="text-muted-foreground mt-2">
          Use AI to identify potential constraints before they impact your project.
        </p>
      </div>
      
      <Separator />
      
      <Card>
        <CardHeader>
          <CardTitle>Generate Predictions</CardTitle>
          <CardDescription>
            Select a project to analyze for potential constraints.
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
                onClick={handlePredictClick} 
                disabled={!selectedProjectId || isPredicting}
                className="w-full"
              >
                {isPredicting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <RotateCw className="mr-2 h-4 w-4" />
                    Predict Constraints
                  </>
                )}
              </Button>
            </div>
            
            {predictionError && (
              <Alert variant="destructive" className="mt-4">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>
                  Failed to predict constraints. Please try again.
                </AlertDescription>
              </Alert>
            )}
          </div>
        </CardContent>
      </Card>
      
      {predictionResult && (
        <>
          <div className="my-6">
            <h2 className="text-2xl font-bold">Prediction Results</h2>
            <p className="text-muted-foreground mt-1">{predictionResult.summary}</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {predictionResult.constraints.map((constraint, index) => (
              <ConstraintPredictionCard key={index} constraint={constraint} />
            ))}
          </div>
          
          {predictionResult.constraints.length === 0 && (
            <Card className="bg-muted">
              <CardContent className="pt-6">
                <div className="text-center py-8">
                  <h3 className="text-lg font-medium">No constraints predicted</h3>
                  <p className="text-muted-foreground mt-2">
                    The AI analysis found no significant constraints for this project.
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