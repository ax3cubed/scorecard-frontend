"use client"

import { useEffect, useState } from "react"
import type { ScoreCardProps } from "@/types/scoreapp"

export function ScoreCard({ title, score, tier }: ScoreCardProps) {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // Animate the card appearance
    setTimeout(() => {
      setIsVisible(true)
    }, 300)
  }, [])

  const getBgColor = () => {
    switch (tier) {
      case "Low Strength":
        return "bg-red-100"
      case "Low to Average Strength":
        return "bg-orange-100"
      case "Average Strength":
        return "bg-yellow-100"
      case "Average to High Strength":
        return "bg-blue-100"
      case "High Strength":
        return "bg-green-100"
      default:
        return "bg-gray-100"
    }
  }

  const getTextColor = () => {
    switch (tier) {
      case "Low Strength":
        return "text-red-700"
      case "Low to Average Strength":
        return "text-orange-700"
      case "Average Strength":
        return "text-yellow-700"
      case "Average to High Strength":
        return "text-blue-700"
      case "High Strength":
        return "text-green-700"
      default:
        return "text-gray-700"
    }
  }

  return (
    <div
      className={`${getBgColor()} p-4 rounded-md transition-all duration-500 transform ${
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
      }`}
    >
      <h3 className="text-gray-700 font-medium">{title}</h3>
      <p className={`text-2xl font-bold ${getTextColor()}`}>{score}</p>
    </div>
  )
}
