export interface KeywordRecommendation {
  keyword: string;
  example: string;
}

export interface AnalysisResult {
  score?: number; // Optional now
  summary: string;
  strengths: string[];
  weaknesses: string[];
  missingKeywords: KeywordRecommendation[];
  formattingIssues: string[];
}

export interface OptimizedResume {
  markdown: string;
  explanation: string;
}

export enum AppStep {
  UPLOAD = 'UPLOAD',
  ANALYZING = 'ANALYZING',
  RESULTS = 'RESULTS',
  OPTIMIZING = 'OPTIMIZING',
  FINAL = 'FINAL'
}

export enum AppMode {
  RESUME = 'RESUME',
  INTERVIEW = 'INTERVIEW'
}

export interface OptimizationRequest {
  resumeText: string;
  jobDescription: string;
}

export type Language = 'en' | 'zh';

export type StreamUpdateCallback = (data: OptimizedResume) => void;
export type StreamAnalysisCallback = (data: AnalysisResult) => void;
export type StreamStringCallback = (text: string) => void;