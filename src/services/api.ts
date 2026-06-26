import { CivicIssue } from '../types';

export interface VisionAnalysisResult {
  title: string;
  description: string;
  category: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  confidence: number;
  department: string;
  hazards: string;
}

export async function analyzeIssueImage(imageBase64: string): Promise<VisionAnalysisResult> {
  const response = await fetch('/api/analyze-image', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ imageBase64 }),
  });

  if (!response.ok) {
    throw new Error('Failed to analyze image using Vision Agent');
  }

  return response.json();
}

export async function chatWithAssistant(
  message: string,
  history: { role: 'user' | 'assistant'; content: string }[],
  issuesContext: CivicIssue[]
): Promise<string> {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ message, history, issuesContext }),
  });

  if (!response.ok) {
    throw new Error('Failed to get response from AI Assistant');
  }

  const data = await response.json();
  return data.response;
}

export async function generateCivicInsights(issues: CivicIssue[]): Promise<string> {
  const response = await fetch('/api/insights', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ issues }),
  });

  if (!response.ok) {
    throw new Error('Failed to generate insights using Insight Agent');
  }

  const data = await response.json();
  return data.insightsText;
}
