"use client"

import { useState, useEffect, useRef } from "react"
import { useMutation } from "@tanstack/react-query"
import { useLocalStorage } from "./use-local-storage"
import { recommendationsApi } from "@/lib/api-client"
import { parseRecommendations, safeJsonParse } from "@/lib/parse-api-responses"
import type { RecommendationResponse } from "@/types/scoreapp"

export function useRecommendations(useStreaming = false) {
  const [recommendations, setRecommendations] = useState<RecommendationResponse>({ benefits: [] })
  const [rawStreamingContent, setRawStreamingContent] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isStreaming, setIsStreaming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [cachedRecommendations, setCachedRecommendations] = useLocalStorage("cached-recommendations", "")
  const hasFetchedRef = useRef(false)
  const abortControllerRef = useRef<AbortController | null>(null)
  const readerRef = useRef<ReadableStreamDefaultReader<Uint8Array> | null>(null)

  // Cleanup function to abort any ongoing requests
  const cleanup = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
    }

    if (readerRef.current) {
      readerRef.current.cancel().catch(console.error)
      readerRef.current = null
    }
  }

  // Mutation for non-streaming fetch
  const { mutate: fetchNonStreamingRecommendations } = useMutation({
    mutationFn: async () => {
      setIsLoading(true)
      setError(null)

      // Create a new AbortController for this request
      cleanup()
      abortControllerRef.current = new AbortController()

      try {
        const response = await recommendationsApi.getRecommendations()
        return response
      } catch (err) {
        if ((err as Error).name === "AbortError") {
        
          return null
        }
        console.error("Error fetching recommendations:", err)
        throw err
      }
    },
    onSuccess: (data) => {
      if (data === null) return // Request was aborted

      try {
        const parsedData = parseRecommendations(data)
        setRecommendations(parsedData)
        setCachedRecommendations(JSON.stringify(parsedData))
      } catch (e) {
        console.error("Error parsing recommendations data:", e)
        setError("Failed to parse recommendations data")
      }
      setIsLoading(false)
      hasFetchedRef.current = true
    },
    onError: (err) => {
      if ((err as Error).name === "AbortError") {
       
        return
      }

      setError(err instanceof Error ? err.message : String(err))
      setIsLoading(false)
      hasFetchedRef.current = true
    },
  })

  // Mutation for streaming fetch
  const { mutate: fetchStreamingRecommendations } = useMutation({
    mutationFn: async () => {
      setIsLoading(true)
      setIsStreaming(true)
      setError(null)
      setRawStreamingContent("")

      // Create a new AbortController for this request
      cleanup()
      abortControllerRef.current = new AbortController()

      try {
        const response = await recommendationsApi.streamRecommendations()

        // Handle streaming content
        if (!response.body) {
          throw new Error("No response body")
        }

        const reader = response.body.getReader()
        readerRef.current = reader
        return reader
      } catch (err) {
        if ((err as Error).name === "AbortError") {
         
          return null
        }
        console.error("Error fetching recommendations:", err)
        throw err
      }
    },
    onSuccess: (reader) => {
      if (reader === null) return // Request was aborted

      let accumulatedContent = ""

      async function readStream() {
        try {
          // We've already checked that reader isn't null above
          const { done, value } = await reader!.read()

          if (done) {
            try {
              // Parse the complete JSON when stream ends
              const parsedContent = parseRecommendations(accumulatedContent)
              setRecommendations(parsedContent)
              setCachedRecommendations(JSON.stringify(parsedContent))
            } catch (e) {
              console.error("Error parsing recommendations stream:", e)
              setError("Failed to parse recommendations stream")
            }

            setIsLoading(false)
            setIsStreaming(false)
            hasFetchedRef.current = true
            readerRef.current = null
            return
          }

          const chunk = new TextDecoder("utf-8").decode(value)
          // Remove the "data:" prefix for display
          const cleanedChunk = chunk.replace(/^data:\s*/gm, "")

          // Update the raw streaming content for immediate display
          accumulatedContent += cleanedChunk
          setRawStreamingContent(accumulatedContent)

          // Try to parse accumulated JSON if it looks complete
          try {
            if (accumulatedContent.trim().startsWith("{") && accumulatedContent.trim().endsWith("}")) {
              const parsed = safeJsonParse(accumulatedContent)
              if (parsed && typeof parsed === "object" && parsed !== null && "benefits" in parsed) {
                setRecommendations(parsed)
              }
            }
          } catch {
            // Ignore parsing errors during streaming
          }

          // Continue reading
          readStream()
        } catch (err) {
          if ((err as Error).name === "AbortError" || (err as Error).message.includes("aborted")) {
            
            return
          }

          console.error("Error reading stream:", err)
          setError(err instanceof Error ? err.message : String(err))
          setIsLoading(false)
          setIsStreaming(false)
          hasFetchedRef.current = true
          readerRef.current = null
        }
      }

      readStream()
    },
    onError: (err) => {
      if ((err as Error).name === "AbortError") {
        return
      }

      setError(err instanceof Error ? err.message : String(err))
      setIsLoading(false)
      setIsStreaming(false)
      hasFetchedRef.current = true
    },
  })

  // Fetch data only once when the component mounts
  useEffect(() => {
    // If we already have cached recommendations, use them
    if (cachedRecommendations && cachedRecommendations !== "") {
      try {
        const parsed = JSON.parse(cachedRecommendations)
        setRecommendations(parsed)
      } catch (e) {
        console.error("Error parsing cached recommendations:", e)
      }
    }

    // Only fetch if we haven't already
    if (!hasFetchedRef.current) {
      if (useStreaming) {
        fetchStreamingRecommendations()
      } else {
        fetchNonStreamingRecommendations()
      }
    }

    // Cleanup function to abort any ongoing requests when component unmounts
    return cleanup
  }, []) // Empty dependency array to run only once

  // Function to manually refresh the data
  const refresh = () => {
    hasFetchedRef.current = false
    if (useStreaming) {
      fetchStreamingRecommendations()
    } else {
      fetchNonStreamingRecommendations()
    }
  }

  return {
    recommendations,
    rawStreamingContent,
    isLoading,
    isStreaming,
    error,
    refresh,
  }
}
