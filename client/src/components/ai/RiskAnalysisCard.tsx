import React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { CustomProgress } from "@/components/ui/custom-progress";
import { Badge } from "@/components/ui/badge";
import { Gauge, Shield, ShieldAlert, ShieldOff } from "lucide-react";
import { RiskFactor } from '@/lib/aiService';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

interface RiskAnalysisCardProps {
  risk: RiskFactor;
}

/**
 * Card component that displays an AI-generated risk analysis for a task
 */
export default function RiskAnalysisCard({ risk }: RiskAnalysisCardProps) {
  const { task, riskFactors, probability, impact, riskScore, recommendations } = risk;
  
  // Get appropriate icon and color based on risk score
  const getRiskLevel = () => {
    if (riskScore >= 0.7) {
      return { 
        color: "text-destructive",
        bgColor: "bg-destructive/10", 
        icon: <ShieldOff className="h-5 w-5 text-destructive" />,
        label: "High Risk"
      };
    } else if (riskScore >= 0.4) {
      return { 
        color: "text-orange-500",
        bgColor: "bg-orange-100",
        icon: <ShieldAlert className="h-5 w-5 text-orange-500" />,
        label: "Medium Risk"
      };
    } else {
      return { 
        color: "text-green-600",
        bgColor: "bg-green-100", 
        icon: <Shield className="h-5 w-5 text-green-500" />,
        label: "Low Risk"
      };
    }
  };
  
  const { color, bgColor, icon, label } = getRiskLevel();
  
  // Convert decimal scores to percentages for display
  const probabilityPercent = Math.round(probability * 100);
  const impactPercent = Math.round(impact * 100);
  const riskScorePercent = Math.round(riskScore * 100);
  
  return (
    <Card className="shadow-md hover:shadow-lg transition-shadow duration-300">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              {icon}
              <span>{task}</span>
            </CardTitle>
            <CardDescription className="mt-1">
              Risk Analysis by AI
            </CardDescription>
          </div>
          <Badge variant="outline" className={`font-medium ${color} ${bgColor}`}>
            {label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pb-2">
        <div className="space-y-3">
          <div className="flex gap-2 flex-wrap">
            {riskFactors.map((factor, index) => (
              <Badge key={index} variant="secondary" className="mb-1">
                {factor}
              </Badge>
            ))}
          </div>
          
          <div className="space-y-1 mt-4">
            <div className="flex justify-between text-xs">
              <span>Probability</span>
              <span className="font-medium">{probabilityPercent}%</span>
            </div>
            <Progress value={probabilityPercent} className="h-2" />
          </div>
          
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span>Impact</span>
              <span className="font-medium">{impactPercent}%</span>
            </div>
            <Progress value={impactPercent} className="h-2" />
          </div>
          
          <div className="space-y-1">
            <div className="flex justify-between text-xs items-center">
              <span className="flex items-center">
                <Gauge className="h-3 w-3 mr-1" /> 
                Risk Score
              </span>
              <span className="font-medium">{riskScorePercent}%</span>
            </div>
            <CustomProgress 
              value={riskScorePercent} 
              className="h-2" 
              indicatorClassName={
                riskScorePercent >= 70 ? "bg-destructive" : 
                riskScorePercent >= 40 ? "bg-orange-500" : 
                "bg-green-500"
              }
            />
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <div className="w-full">
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="item-1" className="border-b-0">
              <AccordionTrigger className="text-sm py-2">
                Recommendations
              </AccordionTrigger>
              <AccordionContent>
                <ul className="list-disc ml-5 text-xs text-muted-foreground space-y-1">
                  {recommendations.map((rec, index) => (
                    <li key={index}>{rec}</li>
                  ))}
                </ul>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </CardFooter>
    </Card>
  );
}