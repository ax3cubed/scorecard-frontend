"use client"

import { useState } from "react"
import { PhoneIcon, CheckCircleIcon, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { StreamingIndicator } from "@/components/streaming-indicator"
import { useRecommendations } from "@/hooks/use-recommendations"

export default function RecommendationSection({ useStreaming = false }: { useStreaming?: boolean }) {
  const { recommendations, isLoading, isStreaming, error } = useRecommendations(useStreaming)
  const [isHovered, setIsHovered] = useState(false)

  return (
    <Card className="bg-white shadow-sm border border-slate-100">
      <CardContent className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="bg-blue-100 p-2 rounded-full">
            <PhoneIcon className="h-5 w-5 text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold">Book a Discovery Call</h3>
          <div className="ml-auto">
            <StreamingIndicator isLoading={isLoading} isStreaming={isStreaming} />
          </div>
        </div>

        <p className="text-slate-700 mb-6">
          Our product specialists can help you understand your results and suggest personalized strategies to improve
          your scores.
        </p>

        {isLoading && !isStreaming ? (
          <div className="flex flex-col items-center justify-center py-4">
            <Loader2 className="h-8 w-8 text-blue-600 animate-spin mb-2" />
            <p className="text-slate-500">Generating recommendations...</p>
          </div>
        ) : error ? (
          <div className="text-red-500 p-4 text-center mb-4">
            <p>{error}</p>
          </div>
        ) : null}

        {recommendations && recommendations.benefits && recommendations.benefits.length > 0 && (
          <div className="space-y-3 mb-6">
            {recommendations.benefits.map((benefit, index) => (
              <div key={index} className="flex items-start">
                <CheckCircleIcon className="h-5 w-5 text-blue-500 mr-2 mt-0.5 flex-shrink-0" />
                <p className="text-slate-700">{benefit}</p>
              </div>
            ))}
          </div>
        )}

        <Button
          className={`w-full bg-blue-600 hover:bg-blue-700 text-white transition-all duration-300 ${
            isHovered ? "transform scale-105" : ""
          }`}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          Book call
        </Button>
      </CardContent>
    </Card>
  )
}
