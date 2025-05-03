import type { Insight, RecommendationResponse } from "@/types/scoreapp"

/**
 * Parses a string that starts with "data:" and contains a JSON array of insights.
 * @param input The raw string from the API (e.g., 'data: [...]').
 * @returns An array of Insight objects or an empty array if parsing fails.
 */
export function parseInsights(input: string): Insight[] {
  try {
    const cleaned = input.replace(/^data:\s*/, "")
    const parsed = JSON.parse(cleaned)
    if (Array.isArray(parsed)) {
      return parsed as Insight[]
    } else {
      console.warn("Parsed data is not an array.")
      return []
    }
  } catch (e) {
    console.error("Failed to parse insights:", e)
    return []
  }
}

/**
 * Parses input data into a RecommendationResponse object
 * @param input - String or object to parse
 * @returns Parsed RecommendationResponse or null if parsing fails
 */
export function parseBenefits(input: unknown): RecommendationResponse | null {
  // Handle empty input
  if (input === null || input === undefined) {
    return null
  }

  try {
    // Case 1: Input is already the correct object type
    if (isRecommendationResponse(input)) {
      return input
    }

    // Case 2: Input is a string that needs parsing
    if (typeof input === "string") {
      // Remove data: prefix if present
      const cleanedInput = input.replace(/^data:\s*/, "")

      // Try to parse the string as JSON
      try {
        const parsed = JSON.parse(cleanedInput)

        // Check if parsed result is already valid
        if (isRecommendationResponse(parsed)) {
          return parsed
        }

        // Handle doubly stringified JSON (parsed result is still a string)
        if (typeof parsed === "string") {
          const secondParse = JSON.parse(parsed)
          if (isRecommendationResponse(secondParse)) {
            return secondParse
          }
        }
      } catch (parseError) {
        // Silent fail - will return null at the end
      }
    }

    return null
  } catch (error) {
    // Safely return null for any errors
    return null
  }
}

/**
 * Type guard to check if an object is a valid RecommendationResponse
 */
function isRecommendationResponse(value: unknown): value is RecommendationResponse {
  return !!value && typeof value === "object" && Array.isArray((value as RecommendationResponse).benefits)
}
