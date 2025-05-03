"use client"

import { useState } from "react"
import { useGeneralInsights, useStrengths, useImprovements } from "@/hooks/use-insights"
import { useRecommendations } from "@/hooks/use-recommendations"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"

export function InsightsDemo() {
  const [useStreaming, setUseStreaming] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  const {
    insights: generalInsights,
    isLoading: generalLoading,
    isStreaming: generalStreaming,
    error: generalError,
  } = useGeneralInsights(useStreaming)

  const {
    insights: strengths,
    rawStreamingContent: strengthsRawContent,
    isLoading: strengthsLoading,
    isStreaming: strengthsStreaming,
    error: strengthsError,
  } = useStrengths(useStreaming)

  const {
    insights: improvements,
    rawStreamingContent: improvementsRawContent,
    isLoading: improvementsLoading,
    isStreaming: improvementsStreaming,
    error: improvementsError,
  } = useImprovements(useStreaming)

  const {
    recommendations,
    rawStreamingContent: recommendationsRawContent,
    isLoading: recommendationsLoading,
    isStreaming: recommendationsStreaming,
    error: recommendationsError,
  } = useRecommendations(useStreaming)

  // Function to force refresh all data
  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1)
  }

  return (
    <div className="space-y-6 p-4" key={refreshKey}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Switch id="streaming-mode" checked={useStreaming} onCheckedChange={setUseStreaming} />
          <label htmlFor="streaming-mode">{useStreaming ? "Streaming Mode" : "Non-Streaming Mode"}</label>
        </div>
        <Button onClick={handleRefresh} variant="outline" size="sm">
          Refresh Data
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            General Insights
            {(generalLoading || generalStreaming) && <Loader2 className="h-4 w-4 animate-spin" />}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {generalError ? (
            <div className="text-red-500">Error: {generalError}</div>
          ) : (
            <p className="whitespace-pre-line">{generalInsights}</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Strengths
            {(strengthsLoading || strengthsStreaming) && <Loader2 className="h-4 w-4 animate-spin" />}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {strengthsError ? (
            <div className="text-red-500">Error: {strengthsError}</div>
          ) : strengthsStreaming ? (
            <pre className="whitespace-pre-wrap text-xs bg-gray-100 p-2 rounded">{strengthsRawContent}</pre>
          ) : (
            <ul className="space-y-4">
              {strengths.map((strength, index) => (
                <li key={index} className="border-b pb-2 last:border-0">
                  <h3 className="font-medium">{strength.title}</h3>
                  <p className="text-sm text-gray-600">{strength.content}</p>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Improvements
            {(improvementsLoading || improvementsStreaming) && <Loader2 className="h-4 w-4 animate-spin" />}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {improvementsError ? (
            <div className="text-red-500">Error: {improvementsError}</div>
          ) : improvementsStreaming ? (
            <pre className="whitespace-pre-wrap text-xs bg-gray-100 p-2 rounded">{improvementsRawContent}</pre>
          ) : (
            <ul className="space-y-4">
              {improvements.map((improvement, index) => (
                <li key={index} className="border-b pb-2 last:border-0">
                  <h3 className="font-medium">{improvement.title}</h3>
                  <p className="text-sm text-gray-600">{improvement.content}</p>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Recommendations
            {(recommendationsLoading || recommendationsStreaming) && <Loader2 className="h-4 w-4 animate-spin" />}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {recommendationsError ? (
            <div className="text-red-500">Error: {recommendationsError}</div>
          ) : recommendationsStreaming ? (
            <pre className="whitespace-pre-wrap text-xs bg-gray-100 p-2 rounded">{recommendationsRawContent}</pre>
          ) : (
            <ul className="space-y-2">
              {recommendations.benefits.map((benefit, index) => (
                <li key={index} className="flex items-start">
                  <span className="text-blue-500 mr-2">•</span>
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
