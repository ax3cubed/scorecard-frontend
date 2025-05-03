"use client"

import { useEffect, useState } from "react"
import type { ScoreBarProps } from "@/types/scoreapp"

export function ScoreBar({ percentage }: ScoreBarProps) {
  const [width, setWidth] = useState(0)

  useEffect(() => {
    // Animate the width from 0 to the actual percentage
    setTimeout(() => {
      setWidth(percentage)
    }, 100)
  }, [percentage])

  return (
    <div className="w-full bg-slate-200 rounded-full h-4">
      <div
        className="bg-gradient-to-r from-orange-400 to-orange-600 h-4 rounded-full transition-all duration-1000 ease-out"
        style={{ width: `${width}%` }}
      ></div>
    </div>
  )
}
