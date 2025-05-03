import type { Insight, RecommendationResponse } from "@/types/scoreapp";
import parseJson from 'parse-json';

/**
 * Cleans JSON text from markdown formatting or streaming prefixes
 * and handles control characters that might break JSON parsing
 */
export function cleanJsonText(text: string): string {
  if (!text) return "";

  // Remove data: prefix common in streaming responses
  let cleaned = text.replace(/^data:\s*/gm, "");

  // Remove markdown code block syntax if present
  if (cleaned.startsWith("```")) {
    const firstLineEnd = cleaned.indexOf("\n");
    if (firstLineEnd !== -1) {
      cleaned = cleaned.substring(firstLineEnd + 1);
    }
  }

  // Remove ``` at the end
  if (cleaned.endsWith("```")) {
    cleaned = cleaned.substring(0, cleaned.length - 3).trim();
  }

  // Handle control characters and escape sequences that might break JSON parsing
  cleaned = cleaned
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, "") // Remove control characters
    .replace(/\\n/g, " ") // Replace newlines with spaces
    .replace(/\\t/g, " ") // Replace tabs with spaces
    .replace(/\\r/g, "") // Remove carriage returns
    .replace(/\\/g, "\\\\") // Escape backslashes
    .replace(/\\"/g, '"') // Fix double quotes
    .replace(/\\'/g, "'") // Fix single quotes
 

  return cleaned;
}

/**
 * Safely tries to parse JSON with improved error handling
 * using parse-json library
 */
export function safeJsonParse(text: string): any {

  try {
    // Use parse-json instead of JSON.parse for better error messages
    return parseJson(text);
  } catch (e) {
    console.warn("Failed to parse JSON:", e);
    return null;
  }
}

/**
 * Parses insights from API response
 * Handles both direct objects and string responses
 */
export function parseInsights(input: unknown): Insight[] {
  try {
    // If input is null or undefined, return empty array
    if (input === null || input === undefined) {
      return [];
    }

    // If input is already an array of insights, return it
    if (
      Array.isArray(input) &&
      input.length > 0 &&
      typeof input[0] === "object" &&
      input[0] !== null &&
      "title" in input[0]
    ) {
      return input as Insight[];
    }

    // If input is a string, try to parse it
    if (typeof input === "string") {
      const cleaned = cleanJsonText(input);
      const parsed = safeJsonParse(cleaned);
      if (parsed && Array.isArray(parsed)) {
        return parsed as Insight[];
      }
    }

    // If input is an object with a content property
    if (typeof input === "object" && input !== null && "content" in input) {
      const content = (input as { content: string }).content;
      const cleaned = cleanJsonText(content);
      const parsed = safeJsonParse(cleaned);
      if (parsed && Array.isArray(parsed)) {
        return parsed as Insight[];
      }
    }

    return [];
  } catch (e) {
    console.error("Error parsing insights:", e);
    return [];
  }
}

/**
 * Parses general insights text from API response
 */
export function parseGeneralInsights(input: unknown): string {
  try {
    // If input is null or undefined, return empty string
    if (input === null || input === undefined) {
      return "";
    }

    // If input is already a string, return it cleaned
    if (typeof input === "string") {
      return input.replace(/^data:\s*/gm, "");
    }

    // If input is an object with a content property
    if (typeof input === "object" && input !== null && "content" in input) {
      return ((input as { content: string }).content || "").replace(/^data:\s*/gm, "");
    }

    return "";
  } catch (e) {
    console.error("Error parsing general insights:", e);
    return "";
  }
}

/**
 * Parses recommendations from API response
 */
export function parseRecommendations(input: unknown): RecommendationResponse {
  const defaultResponse: RecommendationResponse = { benefits: [] };

  try {
    // If input is null or undefined, return default
    if (input === null || input === undefined) {
      return defaultResponse;
    }

    // If input is already a RecommendationResponse, return it
    if (
      typeof input === "object" &&
      input !== null &&
      "benefits" in input &&
      Array.isArray((input as RecommendationResponse).benefits)
    ) {
      return input as RecommendationResponse;
    }

    // If input is a string, try to parse it
    if (typeof input === "string") {
      const cleaned = cleanJsonText(input);
      const parsed = safeJsonParse(cleaned);
      if (parsed && typeof parsed === "object" && parsed !== null && "benefits" in parsed) {
        return parsed as RecommendationResponse;
      }
    }

    // If input is an object with a content property
    if (typeof input === "object" && input !== null && "content" in input) {
      const content = (input as { content: string }).content;
      const cleaned = cleanJsonText(content);
      const parsed = safeJsonParse(cleaned);
      if (parsed && typeof parsed === "object" && parsed !== null && "benefits" in parsed) {
        return parsed as RecommendationResponse;
      }
    }

    return defaultResponse;
  } catch (e) {
    console.error("Error parsing recommendations:", e);
    return defaultResponse;
  }
}

/**
 * Helper function to check if a string might be valid JSON
 * Useful before attempting to parse potentially incomplete streaming chunks
 */
export function mightBeValidJson(text: string): boolean {
  // Clean the text first
  const cleaned = cleanJsonText(text);
  
  // Very basic check - should start with { or [ and end with } or ]
  const trimmed = cleaned.trim();
  
  // Make sure there's actually content to parse
  if (trimmed.length < 2) return false;
  
  // Check for matching brackets
  const startsWithObject = trimmed.startsWith('{');
  const endsWithObject = trimmed.endsWith('}');
  const startsWithArray = trimmed.startsWith('[');
  const endsWithArray = trimmed.endsWith(']');
  
  return (startsWithObject && endsWithObject) || (startsWithArray && endsWithArray);
}