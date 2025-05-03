"use client"

import { Loader2 } from "lucide-react"
import { useState, useEffect } from "react"
import type { LoadingStateProps } from "@/types/scoreapp"

export default function LoadingState({ message = "Loading..." }: LoadingStateProps) {
  const [dots, setDots] = useState("")

  useEffect(() => {
    const interval = setInterval(() => {
      setDots((prev) => {
        if (prev.length >= 3) return ""
        return prev + "."
      })
    }, 500)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex flex-col items-center justify-center p-12 bg-white rounded-lg shadow-sm border border-slate-100">
      <Loader2 className="h-8 w-8 text-blue-600 animate-spin mb-4" />
      <p className="text-slate-700 font-medium">
        {message}
        {dots}
      </p>
      <p className="text-slate-500 text-sm mt-2">This may take a few moments</p>
    </div>
  )
}
