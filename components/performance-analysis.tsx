"use client"

import { CheckCircle, AlertTriangle, Loader2 } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { StreamingIndicator } from "@/components/streaming-indicator"
import { useImprovements, useStrengths } from "@/hooks/use-insights"

export default function PerformanceAnalysis({ useStreaming }: { useStreaming?: boolean }) {
  const {
     insights: strengths,
    isLoading: isLoadingStrengths,
    isStreaming: isStreamingStrengths,
    error: errorStrengths,
  } = useStrengths(useStreaming)
  const {
    insights: improvements,
    isLoading: isLoadingImprovements,
    isStreaming: isStreamingImprovements,
    error: errorImprovements,
  } = useImprovements(useStreaming)

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card className="bg-white shadow-sm border border-slate-100">
        <CardContent className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="bg-green-100 p-2 rounded-full">
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold">What You're Doing Well</h3>
            <div className="ml-auto">
              <StreamingIndicator isLoading={isLoadingStrengths} isStreaming={isStreamingStrengths} />
            </div>
          </div>

          <div className="space-y-4">
            {isLoadingStrengths && !isStreamingStrengths ? (
              <div className="flex flex-col items-center justify-center py-4">
                <Loader2 className="h-8 w-8 text-green-600 animate-spin mb-2" />
                <p className="text-slate-500">Analyzing strengths...</p>
              </div>
            ) : errorStrengths ? (
              <div className="text-red-500 p-4 text-center">
                <p>{errorStrengths}</p>
              </div>
            ) : null}

            {strengths.length > 0 &&
              strengths.map((strength, index) => (
                <div key={index} className="mb-3">
                  <div className="flex items-start">
                    <span className="text-green-500 mr-2">✓</span>
                    <div>
                      <h4 className="font-medium text-slate-800">{strength.title}</h4>
                      <p className="text-slate-600 text-sm">{strength.content}</p>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white shadow-sm border border-slate-100">
        <CardContent className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="bg-orange-100 p-2 rounded-full">
              <AlertTriangle className="h-5 w-5 text-orange-600" />
            </div>
            <h3 className="text-lg font-semibold">Where You Can Improve</h3>
            <div className="ml-auto">
              <StreamingIndicator isLoading={isLoadingImprovements} isStreaming={isStreamingImprovements} />
            </div>
          </div>

          <div className="space-y-4">
            {isLoadingImprovements && !isStreamingImprovements ? (
              <div className="flex flex-col items-center justify-center py-4">
                <Loader2 className="h-8 w-8 text-orange-600 animate-spin mb-2" />
                <p className="text-slate-500">Analyzing improvement areas...</p>
              </div>
            ) : errorImprovements ? (
              <div className="text-red-500 p-4 text-center">
                <p>{errorImprovements}</p>
              </div>
            ) : null}

            {improvements.length > 0 &&
              improvements.map((improvement, index) => (
                <div key={index} className="mb-3">
                  <div className="flex items-start">
                    <span className="text-orange-500 mr-2">!</span>
                    <div>
                      <h4 className="font-medium text-slate-800">{improvement.title}</h4>
                      <p className="text-slate-600 text-sm">{improvement.content}</p>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
