import OpenAI from "openai";

// Create a client for OpenAI API
export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// The newest OpenAI model is "gpt-4o" which was released May 13, 2024. Do not change this unless explicitly requested by the user
const MODEL = "gpt-4o";

export interface ConstraintPredictionResult {
  constraints: {
    type: string;
    description: string;
    likelihood: number;
    impact: number;
    mitigation: string;
  }[];
  summary: string;
}

export interface RiskAnalysisResult {
  risks: {
    task: string;
    riskFactors: string[];
    probability: number;
    impact: number;
    riskScore: number;
    recommendations: string[];
  }[];
  overallRiskScore: number;
  summary: string;
}

/**
 * Analyzes project data to predict potential constraints
 * @param projectData Project, phase, and task data to analyze
 * @returns An analysis of potential constraints
 */
export async function predictConstraints(projectData: any): Promise<ConstraintPredictionResult> {
  try {
    const prompt = `
      As an expert in construction project management and Last Planner System methodology, 
      analyze the following project data to identify potential constraints that might arise.
      
      Project data:
      ${JSON.stringify(projectData, null, 2)}
      
      For each potential constraint identified, please provide:
      1. The type of constraint (labor, material, design, permit, predecessor, access, tools, environment, or other)
      2. A detailed description of the constraint
      3. The likelihood of occurrence (a number from 0.0 to 1.0)
      4. The potential impact on the project (a number from 0.0 to 1.0, where 1.0 is critical)
      5. Suggested mitigation strategy
      
      Also provide a brief summary of the overall constraint analysis.
      
      Format your response as a JSON object with the following structure:
      {
        "constraints": [
          {
            "type": "string",
            "description": "string",
            "likelihood": number,
            "impact": number,
            "mitigation": "string"
          }
        ],
        "summary": "string"
      }
    `;

    const response = await openai.chat.completions.create({
      model: MODEL,
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    // Extract and parse the JSON response
    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error("No content in the response");
    }

    return JSON.parse(content) as ConstraintPredictionResult;
  } catch (error: any) {
    console.error("Error in predictConstraints:", error);
    throw new Error(`Failed to predict constraints: ${error.message}`);
  }
}

/**
 * Analyzes project tasks to identify risks and provide recommendations
 * @param projectTasks The tasks to analyze for risks
 * @returns A risk analysis with recommendations
 */
export async function analyzeRisks(projectTasks: any[]): Promise<RiskAnalysisResult> {
  try {
    const prompt = `
      As an expert in construction project management and risk analysis,
      analyze the following project tasks to identify potential risks.
      
      Project tasks:
      ${JSON.stringify(projectTasks, null, 2)}
      
      For each task that has significant risk, please provide:
      1. The name of the task
      2. Risk factors associated with this task
      3. The probability of the risk occurring (a number from 0.0 to 1.0)
      4. The potential impact if the risk occurs (a number from 0.0 to 1.0, where 1.0 is critical)
      5. A risk score (probability * impact)
      6. Recommendations to mitigate the risk
      
      Also provide an overall risk score for the project (average of all risk scores) and a summary of the risk analysis.
      
      Format your response as a JSON object with the following structure:
      {
        "risks": [
          {
            "task": "string",
            "riskFactors": ["string"],
            "probability": number,
            "impact": number,
            "riskScore": number,
            "recommendations": ["string"]
          }
        ],
        "overallRiskScore": number,
        "summary": "string"
      }
    `;

    const response = await openai.chat.completions.create({
      model: MODEL,
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    // Extract and parse the JSON response
    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error("No content in the response");
    }

    return JSON.parse(content) as RiskAnalysisResult;
  } catch (error: any) {
    console.error("Error in analyzeRisks:", error);
    throw new Error(`Failed to analyze risks: ${error.message}`);
  }
}