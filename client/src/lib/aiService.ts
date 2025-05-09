import { apiRequest } from './queryClient';

export interface ConstraintPrediction {
  type: string;
  description: string;
  likelihood: number;
  impact: number;
  mitigation: string;
}

export interface ConstraintPredictionResult {
  constraints: ConstraintPrediction[];
  summary: string;
}

export interface RiskFactor {
  task: string;
  riskFactors: string[];
  probability: number;
  impact: number;
  riskScore: number;
  recommendations: string[];
}

export interface RiskAnalysisResult {
  risks: RiskFactor[];
  overallRiskScore: number;
  summary: string;
}

/**
 * Uses AI to predict potential constraints for a project
 * @param projectId The ID of the project to analyze
 * @returns A list of predicted constraints and summary
 */
export async function predictProjectConstraints(projectId: number): Promise<ConstraintPredictionResult> {
  const response = await apiRequest('POST', '/api/ai/predict-constraints', { projectId });
  return response.json();
}

/**
 * Uses AI to analyze risks associated with project tasks
 * @param projectId The ID of the project to analyze
 * @returns A risk analysis with recommendations
 */
export async function analyzeProjectRisks(projectId: number): Promise<RiskAnalysisResult> {
  const response = await apiRequest('POST', '/api/ai/analyze-risks', { projectId });
  return response.json();
}