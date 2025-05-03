"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { promptConfigApi } from "@/lib/api-client"

// Hook to fetch a specific prompt configuration
export function usePromptConfig(section: string) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["promptConfig", section],
    queryFn: () => promptConfigApi.getPromptConfig(section),
  })
  return {
    data: data,
    isLoading,
    error,
  }
}

// Hook to save a prompt configuration
export function useSavePromptConfig() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: promptConfigApi.savePromptConfig,
    onSuccess: (data, variables) => {
      // Invalidate the specific prompt config and the list of all configs
      queryClient.invalidateQueries({
        queryKey: ["promptConfig", variables.section],
      })
      queryClient.invalidateQueries({ queryKey: ["promptConfigs"] })
    },
  })
}

// Hook to reset a prompt configuration
export function useResetPromptConfig() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: promptConfigApi.resetPromptConfig,
    onSuccess: (data, variables) => {
      // Invalidate the specific prompt config and the list of all configs
      queryClient.invalidateQueries({ queryKey: ["promptConfig", variables] })
      queryClient.invalidateQueries({ queryKey: ["promptConfigs"] })
    },
  })
}
