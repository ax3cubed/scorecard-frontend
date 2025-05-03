"use client"

import { Suspense } from "react"
import Link from "next/link"
import ScoreHero from "@/components/score-hero"
import InsightSection from "@/components/insight-section"
import RecommendationSection from "@/components/recommendation-section"
import LoadingState from "@/components/loading-state"
import PerformanceAnalysis from "@/components/performance-analysis"
import { RefreshButton } from "@/components/refresh-button"
import { formatDate } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Settings } from "lucide-react"
import { useQuizResult } from "@/hooks/use-quiz-result"
import { InsightsDemo } from "@/components/insights-demo"

export default function Home() {
  const { quizResult, isLoading, error } = useQuizResult()

  if (isLoading) {
    return <LoadingState message="Loading your results..." />
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="bg-red-50 p-6 rounded-lg border border-red-200 text-center">
          <h2 className="text-xl font-semibold text-red-700 mb-2">Error Loading Results</h2>
          <p className="text-red-600">
            We encountered an error while loading your results. Please try refreshing the page.
          </p>
        </div>
      </div>
    )
  }

  if (!quizResult) {
    return <LoadingState message="Preparing your results..." />
  }

  return (
    <main className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 mb-1">Here's your KPI Scorecard results</h1>
            <p className="text-slate-500">Completed on {formatDate(quizResult.finished_at)}</p>
          </div>
          <div className="flex gap-2">
            <RefreshButton />
            <Link href="/admin">
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                <Settings className="h-4 w-4" />
                Admin
              </Button>
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-slate-100 p-6 mb-8">
          <ScoreHero totalScore={quizResult.total_score} categoryScores={quizResult.category_scores} />
        </div>

        <Suspense fallback={<LoadingState message="Generating insights..." />}>
          <InsightSection sectionTitle="Here's What We Learned About You" useStreaming={false} />
        </Suspense>

        <div className="mt-8 mb-8">
          <h2 className="text-2xl font-bold text-slate-800 mb-6">Your Performance Analysis</h2>
          <PerformanceAnalysis useStreaming={false} />
        </div>

        <div className="mt-8 mb-8">
          <h2 className="text-2xl font-bold text-slate-800 mb-6">Suggested Next Steps</h2>
          <Suspense fallback={<LoadingState message="Preparing recommendations..." />}>
            <RecommendationSection useStreaming={false} />
          </Suspense>
        </div>
         
      </div>
    </main>
  )
}
