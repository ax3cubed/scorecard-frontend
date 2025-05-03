import { atom } from "jotai"
import { atomWithStorage } from "jotai/utils"
import type { QuizResult, InsightStrength, InsightImprovement, RecommendationResponse } from "@/types/scoreapp"

// Quiz result atom
export const quizResultAtom = atom<QuizResult | null>(null)

// General insights atom
export const generalInsightsAtom = atom<string>("")
export const generalInsightsLoadingAtom = atom<boolean>(false)
export const generalInsightsErrorAtom = atom<string | null>(null)

// Strengths atoms
export const strengthsAtom = atom<InsightStrength[]>([])
export const strengthsLoadingAtom = atom<boolean>(false)
export const strengthsErrorAtom = atom<string | null>(null)

// Improvements atoms
export const improvementsAtom = atom<InsightImprovement[]>([])
export const improvementsLoadingAtom = atom<boolean>(false)
export const improvementsErrorAtom = atom<string | null>(null)

// Recommendations atoms
export const recommendationsAtom = atom<RecommendationResponse | null>(null)
export const recommendationsLoadingAtom = atom<boolean>(false)
export const recommendationsErrorAtom = atom<string | null>(null)

// Streaming atoms
export const streamingGeneralInsightsAtom = atom<string>("")
export const streamingStrengthsAtom = atom<string>("")
export const streamingImprovementsAtom = atom<string>("")
export const streamingRecommendationsAtom = atom<string>("")

// Cache atoms (using localStorage)
export const cachedGeneralInsightsAtom = atomWithStorage<string>("cached-general-insights", "")
export const cachedStrengthsAtom = atomWithStorage<string>("cached-strengths", "[]")
export const cachedImprovementsAtom = atomWithStorage<string>("cached-improvements", "[]")
export const cachedRecommendationsAtom = atomWithStorage<string>("cached-recommendations", '{"benefits":[]}')
