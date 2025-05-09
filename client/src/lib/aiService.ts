import OpenAI from "openai";

// Initialize OpenAI with API key from environment variables
const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY || undefined,
  dangerouslyAllowBrowser: true // Note: In production, this should be handled server-side
});

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const MODEL = "gpt-4o";

export interface AIContextData {
  context: string;
  pageType: string;
  currentTask?: string;
  projectData?: any;
  userAction?: string;
  userRole?: string;
}

export interface AISuggestion {
  suggestion: string;
  explanation?: string;
  priority: "high" | "medium" | "low";
}

export interface ConstraintPrediction {
  id: string;
  taskName: string;
  description: string;
  type: string;
  probability: number;
  impact: string;
  recommendedAction: string;
}

export interface RiskFactor {
  id: string;
  category: string;
  description: string;
  probability: number;
  impact: number;
  riskScore: number;
  mitigation: string;
  status: "open" | "monitoring" | "mitigated";
}

export interface Recommendation {
  id: string;
  description: string;
  impact: string;
  effort: "low" | "medium" | "high";
  priority: "low" | "medium" | "high";
}

export async function predictProjectConstraints(projectId: number): Promise<{
  constraints: ConstraintPrediction[];
  riskScore: number;
  recommendations: Recommendation[];
}> {
  try {
    // In a real implementation, we would call the OpenAI API with project data
    // For now, we'll return mock data
    const response = await fetch(`/api/ai/predict-constraints`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ projectId }),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch constraint predictions');
    }

    return await response.json();
  } catch (error) {
    console.error('Error predicting constraints:', error);
    // Return empty results
    return {
      constraints: [],
      riskScore: 0,
      recommendations: []
    };
  }
}

export async function analyzeProjectRisks(projectId: number): Promise<{
  riskFactors: RiskFactor[];
  overallRiskScore: number;
  recommendations: Recommendation[];
}> {
  try {
    // In a real implementation, we would call the OpenAI API with project data
    // For now, we'll return mock data
    const response = await fetch(`/api/ai/analyze-risks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ projectId }),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch risk analysis');
    }

    return await response.json();
  } catch (error) {
    console.error('Error analyzing risks:', error);
    // Return empty results
    return {
      riskFactors: [],
      overallRiskScore: 0,
      recommendations: []
    };
  }
}

export async function getAISuggestions(contextData: AIContextData): Promise<AISuggestion[]> {
  try {
    // Check if API key is available
    if (!openai.apiKey) {
      console.warn('OpenAI API key not found. Using fallback suggestions.');
      return getFallbackSuggestions(contextData.pageType);
    }

    const prompt = generatePrompt(contextData);
    
    const response = await openai.chat.completions.create({
      model: MODEL,
      messages: [
        {
          role: "system",
          content: "You are an AI assistant specialized in construction project management using the Last Planner System. Provide concise, actionable suggestions based on the current context."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
      max_tokens: 500
    });

    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error("Empty response from OpenAI API");
    }

    const parsedContent = JSON.parse(content);
    return parsedContent.suggestions || [];
    
  } catch (error) {
    console.error("Error getting AI suggestions:", error);
    return getFallbackSuggestions(contextData.pageType);
  }
}

function generatePrompt(contextData: AIContextData): string {
  return `
  Based on the following context, provide 3 targeted suggestions for construction project management using the Last Planner System.

  Current page: ${contextData.pageType}
  Current context: ${contextData.context}
  ${contextData.currentTask ? `Current task: ${contextData.currentTask}` : ''}
  ${contextData.userAction ? `User action: ${contextData.userAction}` : ''}
  ${contextData.userRole ? `User role: ${contextData.userRole}` : 'User role: Project Manager'}
  
  Focus your suggestions on helping the user make better decisions or avoid common pitfalls in the current context.
  
  Return your response in the following JSON format:
  {
    "suggestions": [
      {
        "suggestion": "A concise, actionable suggestion",
        "explanation": "A brief explanation of why this is important",
        "priority": "high|medium|low"
      },
      ...
    ]
  }
  `;
}

function getFallbackSuggestions(pageType: string): AISuggestion[] {
  const fallbackMap: Record<string, AISuggestion[]> = {
    "task-prioritization": [
      {
        suggestion: "Prioritize tasks with dependencies first",
        explanation: "Tasks that block other work should be completed earlier to prevent workflow disruptions",
        priority: "high"
      },
      {
        suggestion: "Consider resource constraints when scheduling",
        explanation: "Ensure trades and crews are not overallocated across concurrent tasks",
        priority: "medium"
      },
      {
        suggestion: "Flag high-risk tasks for special attention",
        explanation: "Tasks with uncertain outcomes need more monitoring and contingency planning",
        priority: "high"
      }
    ],
    "make-ready": [
      {
        suggestion: "Verify all constraints are resolved before marking ready",
        explanation: "Tasks with unresolved constraints often lead to workflow disruptions",
        priority: "high"
      },
      {
        suggestion: "Check for interdependencies with other teams",
        explanation: "Coordination issues are a common cause of delays in construction",
        priority: "medium"
      },
      {
        suggestion: "Document readiness decisions and assumptions",
        explanation: "This provides accountability and helps with future learning",
        priority: "low"
      }
    ],
    "constraints": [
      {
        suggestion: "Assign clear ownership for each constraint",
        explanation: "Accountability ensures constraints get resolved in a timely manner",
        priority: "high"
      },
      {
        suggestion: "Set target resolution dates ahead of task start",
        explanation: "This creates buffer time for unexpected issues",
        priority: "medium"
      },
      {
        suggestion: "Group similar constraints for efficient resolution",
        explanation: "Batching similar issues can help resolve them more efficiently",
        priority: "low"
      }
    ],
    "commitments": [
      {
        suggestion: "Make commitments only when prerequisites are ready",
        explanation: "Reliable commitments require confirmed prerequisites",
        priority: "high"
      },
      {
        suggestion: "Include buffer time for unexpected issues",
        explanation: "Some buffer helps maintain reliability despite minor disruptions",
        priority: "medium"
      },
      {
        suggestion: "Update commitment status as soon as issues arise",
        explanation: "Early communication of problems allows for timely adjustments",
        priority: "high"
      }
    ],
    "risk-analysis": [
      {
        suggestion: "Focus first on high-probability, high-impact risks",
        explanation: "Address the most critical threats to project success first",
        priority: "high"
      },
      {
        suggestion: "Create contingency plans for critical path activities",
        explanation: "Delays in critical path directly impact project completion",
        priority: "high"
      },
      {
        suggestion: "Review historical data for similar projects",
        explanation: "Past projects often reveal patterns of recurring risks",
        priority: "medium"
      }
    ],
    "default": [
      {
        suggestion: "Break down complex tasks into manageable parts",
        explanation: "Smaller tasks are easier to estimate, execute and track",
        priority: "medium"
      },
      {
        suggestion: "Document decisions and assumptions",
        explanation: "This helps with future learning and accountability",
        priority: "low"
      },
      {
        suggestion: "Communicate changes to all stakeholders",
        explanation: "Keeping everyone informed prevents coordination issues",
        priority: "medium"
      }
    ]
  };

  return fallbackMap[pageType] || fallbackMap["default"];
}