import { ScoreBar } from "@/components/score-bar"
import { ScoreCard } from "@/components/score-card"
import type { ScoreHeroProps } from "@/types/scoreapp"

export default function ScoreHero({ totalScore, categoryScores }: ScoreHeroProps) {
  return (
    <div>
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-2">Your Score: {Math.round(totalScore?.percent)}/100</h2>
        <ScoreBar percentage={totalScore?.percent} />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {categoryScores?.map((score) => (
          <ScoreCard
            key={score.category.id}
            title={score.category.title}
            score={score.denominator10.toFixed(1)}
            tier={score.tier}
          />
        ))}
      </div>

      <div className="mt-6">
        <h3 className="text-md font-medium mb-2">Score Interpretation</h3>
        <div className="space-y-1">
          <div className="flex items-center">
            <span className="h-3 w-3 rounded-full bg-red-500 mr-2"></span>
            <span className="text-sm">Low Strength</span>
          </div>
          <div className="flex items-center">
            <span className="h-3 w-3 rounded-full bg-orange-500 mr-2"></span>
            <span className="text-sm">Low to Average Strength</span>
          </div>
          <div className="flex items-center">
            <span className="h-3 w-3 rounded-full bg-yellow-500 mr-2"></span>
            <span className="text-sm">Average Strength</span>
          </div>
          <div className="flex items-center">
            <span className="h-3 w-3 rounded-full bg-blue-500 mr-2"></span>
            <span className="text-sm">Average to High Strength</span>
          </div>
          <div className="flex items-center">
            <span className="h-3 w-3 rounded-full bg-green-500 mr-2"></span>
            <span className="text-sm">High Strength</span>
          </div>
        </div>
      </div>
    </div>
  )
}
