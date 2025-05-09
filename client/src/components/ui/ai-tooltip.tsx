import React, { useState, useEffect } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

interface AITooltipProps {
  children: React.ReactNode;
  contextKey: string;
  triggerText?: string;
  iconOnly?: boolean;
  delay?: number; // Delay before showing the tooltip in ms
  autoShow?: boolean; // Whether to automatically show the tooltip after delay
}

const SUGGESTIONS_MAP: Record<string, string[]> = {
  "task-prioritization": [
    "Consider prioritizing tasks with dependencies first",
    "Tasks with high risk factors should be addressed earlier",
    "Balance resource allocation across trades to prevent bottlenecks"
  ],
  "make-ready-process": [
    "Ensure all prerequisite tasks are completed before marking ready",
    "Check material availability before proceeding",
    "Verify all permits and approvals are in place"
  ],
  "constraint-management": [
    "Categorize constraints to identify patterns",
    "Monitor high-impact constraints more frequently",
    "Assign clear ownership for constraint resolution"
  ],
  "commitment-planning": [
    "Verify resource availability before making commitments",
    "Keep buffers for unexpected delays",
    "Break down large commitments into smaller tasks"
  ],
  "risk-analysis": [
    "Focus on high-probability, high-impact risks first",
    "Develop contingency plans for critical path activities",
    "Consider weather and external factors in risk assessment"
  ]
};

export function AITooltip({ 
  children, 
  contextKey, 
  triggerText = "AI Help",
  iconOnly = false,
  delay = 0,
  autoShow = false
}: AITooltipProps) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // If autoShow is true, open the tooltip after specified delay
    if (autoShow && delay > 0) {
      const timer = setTimeout(() => {
        setIsOpen(true);
      }, delay);
      return () => clearTimeout(timer);
    }
  }, [autoShow, delay]);

  // Function to get suggestions from static mapping or AI API
  const getSuggestions = async () => {
    setIsLoading(true);
    
    try {
      // In a real implementation, this would call the AI API based on contextKey
      // For now, we'll use our predefined mapping
      const staticSuggestions = SUGGESTIONS_MAP[contextKey] || [
        "No specific suggestions available for this context",
        "Try exploring different approaches to solve this problem",
        "Review project documentation for more guidance"
      ];
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 600));
      
      setSuggestions(staticSuggestions);
    } catch (error) {
      console.error("Error fetching suggestions:", error);
      setSuggestions(["Unable to load suggestions. Please try again later."]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTooltipOpen = () => {
    if (!isOpen) {
      setIsOpen(true);
      if (suggestions.length === 0) {
        getSuggestions();
      }
    }
  };

  return (
    <TooltipProvider>
      <Tooltip open={isOpen} onOpenChange={setIsOpen}>
        <TooltipTrigger asChild onClick={handleTooltipOpen}>
          {iconOnly ? (
            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
              <span className="material-icons text-blue-500">tips_and_updates</span>
              <span className="sr-only">AI Help</span>
            </Button>
          ) : (
            <Button variant="outline" size="sm" className="gap-2 text-blue-500 border-blue-200 hover:bg-blue-50">
              <span className="material-icons text-sm">tips_and_updates</span>
              {triggerText}
            </Button>
          )}
        </TooltipTrigger>
        <TooltipContent className="w-80 p-0 bg-white shadow-lg rounded-lg border border-blue-100 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-3 border-b border-blue-100">
            <div className="flex items-center gap-2">
              <span className="material-icons text-blue-500">tips_and_updates</span>
              <h3 className="font-medium text-blue-700">AI Suggestions</h3>
            </div>
            <p className="text-xs text-blue-600 mt-1">
              Contextual help based on your current activity
            </p>
          </div>
          <div className="p-3">
            {isLoading ? (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="h-6 w-6 text-blue-500 animate-spin" />
                <span className="ml-2 text-blue-700">Generating suggestions...</span>
              </div>
            ) : (
              <ul className="space-y-2">
                {suggestions.map((suggestion, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="material-icons text-blue-500 text-sm mt-0.5">check_circle</span>
                    <span className="text-sm text-gray-700">{suggestion}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="bg-gradient-to-r from-indigo-50 to-blue-50 p-2 text-center border-t border-blue-100">
            <p className="text-xs text-blue-600">
              {children}
            </p>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}