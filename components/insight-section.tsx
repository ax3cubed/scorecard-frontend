"use client"

import { Loader2, RefreshCw } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { StreamingIndicator } from "@/components/streaming-indicator"
import { StreamingText } from "@/components/streaming-text"
import { useGeneralInsights } from "@/hooks/use-insights"

export default function InsightSection({
  sectionTitle,
  useStreaming,
}: { sectionTitle: string; useStreaming?: boolean }) {
  const { insights, isLoading, isStreaming, error, refresh, } = useGeneralInsights(useStreaming)

  return (
    <Card className="bg-white shadow-sm border border-slate-100 mb-8">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-slate-800">{sectionTitle}</h2>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={refresh}
              disabled={isLoading || isStreaming}
              className="h-8 w-8 p-0"
            >
              <RefreshCw className="h-4 w-4" />
              <span className="sr-only">Refresh</span>
            </Button>
            <StreamingIndicator isStreaming={isStreaming} />
          </div>
        </div>

        {isLoading && !isStreaming ? (
          <div className="flex flex-col items-center justify-center py-8">
            <Loader2 className="h-10 w-10 text-blue-600 animate-spin mb-4" />
            <p className="text-slate-500">Generating insights...</p>
          </div>
        ) : error ? (
          <div className="text-red-500 p-4 text-center">
            <p>{error}</p>
          </div>
        ) : insights ? (
          <div className="prose prose-slate max-w-none">
            <StreamingText text={insights} isStreaming={isStreaming} className="text-slate-700 leading-relaxed" />
          </div>
        ) : (
          <div className="text-slate-500 p-4 text-center">
            <p>No insights available. Click refresh to generate.</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
