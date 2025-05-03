"use client"

import { useQuery } from "@tanstack/react-query"
import { quizApi } from "@/lib/api-client"

export function useQuizResult() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["quizResult"],
    queryFn: quizApi.getLatestQuizResult,
  })

  return {
    quizResult: data?.data,
    isLoading,
    error,
  }
}
