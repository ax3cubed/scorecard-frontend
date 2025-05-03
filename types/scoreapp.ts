// Category Type
export interface Category {
  id: string
  title: string
}

// Score Types
export interface ScoreMetrics {
  actual: string
  percent: number
  denominator10: number
  tier: ScoreTier
}

export type ScoreTier =
  | "Low Strength"
  | "Low to Average Strength"
  | "Average Strength"
  | "Average to High Strength"
  | "High Strength"

export interface CategoryScore extends ScoreMetrics {
  category: Category
}

export interface TotalScore extends ScoreMetrics {
  category: null
}

// Main Quiz Result Type
export interface QuizResult {
  event_name: string
  data: {
    id: string
    status: string
    key: string
    first_name: string
    last_name: string
    full_name: string
    email: string
    started_at: string
    finished_at: string
    opt_in: boolean
    opt_in_detail: string
    ip_address: string
    ip_address_country: string
    lead_form_questions: any[]
    quiz_questions: any[]
    report: string
    result_url: string
    lowest_category: Category
    highest_category: Category
    total_score: TotalScore
    category_scores: CategoryScore[]
    audiences: any[]
  }
}

// Component Prop Types
export interface UserInfoProps {
  name: string
  email: string
  country: string
}

export interface ScoreHeroProps {
  totalScore: TotalScore
  categoryScores: CategoryScore[]
}

export interface ScoreBarProps {
  percentage: number
}

export interface ScoreCardProps {
  title: string
  score: string
  tier: ScoreTier
}

export interface LoadingStateProps {
  message?: string
}

// API Response Types
export interface InsightStrength {
  title: string
  content: string
}

export interface InsightImprovement {
  title: string
  content: string
}

export interface RecommendationResponse {
  benefits: string[]
}

export type InsightsType = "general" | "strengths" | "improvements"

export enum InsightsTypeEnum {
  General = "general",
  Strengths = "strengths",
  Improvements = "improvements",
}

export interface PromptConfig {
  section: string
  template: string
  enabled: boolean
}
export type Insight = {
  title: string
  content: string
}
