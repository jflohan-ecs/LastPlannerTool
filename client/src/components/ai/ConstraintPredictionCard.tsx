import React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, AlertTriangle, CheckCircle2 } from "lucide-react";
import { ConstraintPrediction } from '@/lib/aiService';

interface ConstraintPredictionCardProps {
  constraint: ConstraintPrediction;
}

/**
 * Card component that displays an AI-predicted constraint with risk level indicators
 */
export default function ConstraintPredictionCard({ constraint }: ConstraintPredictionCardProps) {
  const { type, description, likelihood, impact, mitigation } = constraint;
  
  // Calculate risk score as likelihood × impact, on a scale of 0-100
  const riskScore = Math.round(likelihood * impact * 100);
  
  // Get appropriate icon and color based on risk score
  const getRiskLevel = () => {
    if (riskScore >= 70) {
      return { 
        color: "text-destructive",
        bgColor: "bg-destructive/10", 
        icon: <AlertCircle className="h-5 w-5 text-destructive" />,
        label: "High Risk"
      };
    } else if (riskScore >= 40) {
      return { 
        color: "text-warning",
        bgColor: "bg-orange-100",
        icon: <AlertTriangle className="h-5 w-5 text-orange-500" />,
        label: "Medium Risk"
      };
    } else {
      return { 
        color: "text-green-600",
        bgColor: "bg-green-100", 
        icon: <CheckCircle2 className="h-5 w-5 text-green-500" />,
        label: "Low Risk"
      };
    }
  };
  
  const { color, bgColor, icon, label } = getRiskLevel();
  
  return (
    <Card className="shadow-md hover:shadow-lg transition-shadow duration-300">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              {icon}
              <span>Predicted Constraint</span>
            </CardTitle>
            <CardDescription className="mt-1">
              Type: <Badge variant="outline" className="ml-1 font-medium">{type}</Badge>
            </CardDescription>
          </div>
          <Badge variant="outline" className={`font-medium ${color} ${bgColor}`}>
            {label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pb-2">
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground font-medium mb-2">{description}</p>
          
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span>Likelihood</span>
              <span className="font-medium">{Math.round(likelihood * 100)}%</span>
            </div>
            <Progress value={likelihood * 100} className="h-2" />
          </div>
          
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span>Impact</span>
              <span className="font-medium">{Math.round(impact * 100)}%</span>
            </div>
            <Progress value={impact * 100} className="h-2" />
          </div>
          
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span>Risk Score</span>
              <span className="font-medium">{riskScore}%</span>
            </div>
            <Progress value={riskScore} className="h-2" />
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <div className="w-full">
          <h4 className="text-sm font-semibold mb-1">Mitigation Strategy:</h4>
          <p className="text-xs text-muted-foreground">{mitigation}</p>
        </div>
      </CardFooter>
    </Card>
  );
}