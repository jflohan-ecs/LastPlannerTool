import React, { useState, useEffect } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getAISuggestions, type AIContextData, type AISuggestion } from "@/lib/aiService";

interface AITooltipProProps {
  children?: React.ReactNode;
  contextData: AIContextData;
  triggerText?: string;
  iconOnly?: boolean;
  delay?: number; // Delay before showing the tooltip in ms
  autoShow?: boolean; // Whether to automatically show the tooltip after delay
  position?: "top" | "bottom" | "left" | "right";
  variant?: "tooltip" | "card";
}

export function AITooltipPro({ 
  children, 
  contextData, 
  triggerText = "AI Insights",
  iconOnly = false,
  delay = 0,
  autoShow = false,
  position = "top",
  variant = "tooltip"
}: AITooltipProProps) {
  const [suggestions, setSuggestions] = useState<AISuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // If autoShow is true, open the tooltip after specified delay
    if (autoShow && delay > 0) {
      const timer = setTimeout(() => {
        setIsOpen(true);
        fetchSuggestions();
      }, delay);
      return () => clearTimeout(timer);
    }
  }, [autoShow, delay, contextData]);

  const fetchSuggestions = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const fetchedSuggestions = await getAISuggestions(contextData);
      setSuggestions(fetchedSuggestions);
    } catch (err) {
      console.error("Error fetching AI suggestions:", err);
      setError("Unable to load AI insights. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleTooltipOpen = () => {
    if (!isOpen) {
      setIsOpen(true);
      if (suggestions.length === 0 && !isLoading) {
        fetchSuggestions();
      }
    }
  };

  // Helper to get the right color for priority badges
  const getPriorityColor = (priority: "high" | "medium" | "low") => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800 hover:bg-red-100";
      case "medium":
        return "bg-yellow-100 text-yellow-800 hover:bg-yellow-100";
      case "low":
        return "bg-green-100 text-green-800 hover:bg-green-100";
      default:
        return "bg-blue-100 text-blue-800 hover:bg-blue-100";
    }
  };

  if (variant === "card") {
    return (
      <Card className="border border-blue-100 overflow-hidden shadow-md">
        <CardContent className="p-0">
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-3 border-b border-blue-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-icons text-blue-500">tips_and_updates</span>
                <h3 className="font-medium text-blue-700">{triggerText}</h3>
              </div>
              {isLoading ? (
                <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />
              ) : (
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-6 w-6 rounded-full" 
                  onClick={fetchSuggestions}
                >
                  <span className="material-icons text-sm text-blue-500">refresh</span>
                </Button>
              )}
            </div>
          </div>
          <div className="p-3">
            {error ? (
              <div className="text-sm text-red-600 p-2">{error}</div>
            ) : isLoading ? (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="h-6 w-6 text-blue-500 animate-spin" />
                <span className="ml-2 text-blue-700">Generating insights...</span>
              </div>
            ) : (
              <ul className="space-y-3">
                {suggestions.map((suggestion, index) => (
                  <li key={index} className="space-y-1">
                    <div className="flex items-start gap-2">
                      <span className="material-icons text-blue-500 text-sm mt-0.5">check_circle</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-gray-800">{suggestion.suggestion}</span>
                          <Badge variant="outline" className={getPriorityColor(suggestion.priority)}>
                            {suggestion.priority}
                          </Badge>
                        </div>
                        {suggestion.explanation && (
                          <p className="text-xs text-gray-600 mt-1">{suggestion.explanation}</p>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {children && (
            <div className="bg-gradient-to-r from-indigo-50 to-blue-50 p-2 text-center border-t border-blue-100">
              <p className="text-xs text-blue-600">
                {children}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <TooltipProvider>
      <Tooltip open={isOpen} onOpenChange={setIsOpen}>
        <TooltipTrigger asChild onClick={handleTooltipOpen}>
          {iconOnly ? (
            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
              <span className="material-icons text-blue-500">tips_and_updates</span>
              <span className="sr-only">{triggerText}</span>
            </Button>
          ) : (
            <Button variant="outline" size="sm" className="gap-2 text-blue-500 border-blue-200 hover:bg-blue-50">
              <span className="material-icons text-sm">tips_and_updates</span>
              {triggerText}
            </Button>
          )}
        </TooltipTrigger>
        <TooltipContent 
          side={position}
          className="w-80 p-0 bg-white shadow-lg rounded-lg border border-blue-100 overflow-hidden"
        >
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-3 border-b border-blue-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-icons text-blue-500">tips_and_updates</span>
                <h3 className="font-medium text-blue-700">AI Insights</h3>
              </div>
              {isLoading ? (
                <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />
              ) : (
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-6 w-6 rounded-full" 
                  onClick={fetchSuggestions}
                >
                  <span className="material-icons text-sm text-blue-500">refresh</span>
                </Button>
              )}
            </div>
            <p className="text-xs text-blue-600 mt-1">
              Contextual help for {contextData.pageType.replace(/-/g, ' ')}
            </p>
          </div>
          <div className="p-3">
            {error ? (
              <div className="text-sm text-red-600 p-2">{error}</div>
            ) : isLoading ? (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="h-6 w-6 text-blue-500 animate-spin" />
                <span className="ml-2 text-blue-700">Generating insights...</span>
              </div>
            ) : (
              <ul className="space-y-3">
                {suggestions.map((suggestion, index) => (
                  <li key={index} className="space-y-1">
                    <div className="flex items-start gap-2">
                      <span className="material-icons text-blue-500 text-sm mt-0.5">check_circle</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-gray-800">{suggestion.suggestion}</span>
                          <Badge variant="outline" className={getPriorityColor(suggestion.priority)}>
                            {suggestion.priority}
                          </Badge>
                        </div>
                        {suggestion.explanation && (
                          <p className="text-xs text-gray-600 mt-1">{suggestion.explanation}</p>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {children && (
            <div className="bg-gradient-to-r from-indigo-50 to-blue-50 p-2 text-center border-t border-blue-100">
              <p className="text-xs text-blue-600">
                {children}
              </p>
            </div>
          )}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}