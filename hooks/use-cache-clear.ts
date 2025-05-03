"use client"

import { useQueryClient } from "@tanstack/react-query"

export function useCacheClear() {
  const queryClient = useQueryClient()

  return () => {
    // Clear React Query cache
    queryClient.invalidateQueries({ queryKey: ["quizResult"] })
    queryClient.invalidateQueries({ queryKey: ["insights"] })
    queryClient.invalidateQueries({ queryKey: ["recommendations"] })
    queryClient.invalidateQueries({ queryKey: ["promptConfig"] })

    // Clear localStorage
    localStorage.removeItem("cached-general-insights")
    localStorage.removeItem("cached-strengths")
    localStorage.removeItem("cached-improvements")
    localStorage.removeItem("cached-recommendations")
  }
}
