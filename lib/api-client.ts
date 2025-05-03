import type { InsightsType, PromptConfig, QuizResult } from "@/types/scoreapp"

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"

// Helper function for making API requests using fetch
async function fetchAPI<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${BASE_URL}${endpoint}`

  const defaultHeaders = {
    "Content-Type": "application/json",
  }

  const config: RequestInit = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  }

  const response = await fetch(url, config)

  if (!response.ok) {
    throw new Error(`API error: ${response.status} ${response.statusText}`)
  }

  // For stream responses, return the response object directly
  if (options.headers && (options.headers as Record<string, string>)["Accept"] === "text/event-stream") {
    return response as unknown as T
  }

  // For regular responses, parse JSON
  return response.json()
}

export const insightsApi = {
  // Get insights (non-streaming)
  getInsights: (type: InsightsType, abortController?: AbortController) => {
    return fetchAPI(`/insights`, {
      method: "POST",
      body: JSON.stringify({ type }),
      signal: abortController?.signal,
    })
  },

  // Stream insights
  streamInsights: (type: InsightsType, abortController?: AbortController) => {
    return fetchAPI<Response>(`/stream/insights`, {
      method: "POST",
      body: JSON.stringify({ type }),
      headers: {
        Accept: "text/event-stream",
      },
      signal: abortController?.signal,
    })
  },
}

export const recommendationsApi = {
  // Get recommendations (non-streaming)
  getRecommendations: (abortController?: AbortController) => {
    return fetchAPI(`/recommendations`, {
      method: "POST",
      signal: abortController?.signal,
    })
  },

  // Stream recommendations
  streamRecommendations: (abortController?: AbortController) => {
    return fetchAPI<Response>(`/stream/recommendations`, {
      method: "POST",
      headers: {
        Accept: "text/event-stream",
      },
      signal: abortController?.signal,
    })
  },
}

export const quizApi = {
  // Quiz results
  getLatestQuizResult: (abortController?: AbortController) => 
    fetchAPI<QuizResult>(`/quiz-results/latest`, {
      signal: abortController?.signal,
    }),

  getQuizResults: (abortController?: AbortController) => 
    fetchAPI<QuizResult[]>(`/quiz-results`, {
      signal: abortController?.signal,
    }),

  getQuizResult: (id: string, abortController?: AbortController) => 
    fetchAPI<QuizResult>(`/quiz-results/${id}`, {
      signal: abortController?.signal,
    }),
}

export const promptConfigApi = {
  // Prompt configuration
  getAllPromptConfigs: (abortController?: AbortController) => 
    fetchAPI<PromptConfig[]>(`/prompt-config`, {
      signal: abortController?.signal,
    }),

  getPromptConfig: (section: string, abortController?: AbortController) => 
    fetchAPI<PromptConfig>(`/prompt-config/${section}`, {
      signal: abortController?.signal,
    }),

  savePromptConfig: (config: PromptConfig, abortController?: AbortController) => {
    return fetchAPI<{ message: string; data: PromptConfig }>(`/prompt-config`, {
      method: "POST",
      body: JSON.stringify(config),
      signal: abortController?.signal,
    })
  },

  resetPromptConfig: (section: string, abortController?: AbortController) => {
    return fetchAPI<{ message: string; data: PromptConfig }>(`/prompt-config/${section}/reset`, {
      method: "POST",
      signal: abortController?.signal,
    })
  },
}

export default {
  fetch: fetchAPI,
  BASE_URL,
}