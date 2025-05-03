"use client";

import { useState, useEffect, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { useLocalStorage } from "./use-local-storage";
import { insightsApi } from "@/lib/api-client";
import {
	parseGeneralInsights,
	parseInsights,
	safeJsonParse,
} from "@/lib/parse-api-responses";
import type { Insight, InsightsType } from "@/types/scoreapp";

// Hook for general insights
export function useGeneralInsights(useStreaming = false) {
	const [insights, setInsights] = useState("");
	const [streamingText, setStreamingText] = useState("");
	const [isLoading, setIsLoading] = useState(false);
	const [isStreaming, setIsStreaming] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [cachedInsights, setCachedInsights] = useLocalStorage(
		"cached-general-insights",
		""
	);
	const hasFetchedRef = useRef(false);
	const abortControllerRef = useRef<AbortController | null>(null);
	const readerRef = useRef<ReadableStreamDefaultReader<Uint8Array> | null>(
		null
	);

	// Cleanup function to abort any ongoing requests
	const cleanup = () => {
		if (abortControllerRef.current) {
			abortControllerRef.current.abort();
			abortControllerRef.current = null;
		}

		if (readerRef.current) {
			readerRef.current.cancel().catch(console.error);
			readerRef.current = null;
		}
	};

	// Mutation for non-streaming fetch
	const { mutate: fetchNonStreamingInsights } = useMutation({
		mutationFn: async () => {
			setIsLoading(true);
			setError(null);

			// Create a new AbortController for this request
			abortControllerRef.current = new AbortController();

			try {
				const response = await insightsApi.getInsights(
					"general",
					abortControllerRef.current
				);
				cleanup();
				return response;
			} catch (err) {
				if ((err as Error).name === "AbortError") {
				 
					return null;
				}
				console.error("Error fetching general insights:", err);
				throw err;
			}
		},
		onSuccess: (data) => {
			if (data === null) return; // Request was aborted

			const parsedContent = parseGeneralInsights(data);
			setInsights(parsedContent);
			setCachedInsights(parsedContent);
			setIsLoading(false);
			hasFetchedRef.current = true;
		},
		onError: (err) => {
			setError(err instanceof Error ? err.message : String(err));
			setIsLoading(false);
			hasFetchedRef.current = true;
		},
	});

	// Mutation for streaming fetch
	const { mutate: fetchStreamingInsights } = useMutation({
		mutationFn: async () => {
			setIsLoading(true);
			setIsStreaming(true);
			setError(null);
			setStreamingText("");

			// Create a new AbortController for this request
			abortControllerRef.current = new AbortController();

			try {
				const response = await insightsApi.streamInsights(
					"general",
					abortControllerRef.current
				);

				// Handle streaming content
				if (!response.body) {
					throw new Error("No response body");
				}

				const reader = response.body.getReader();
				readerRef.current = reader;
				return reader;
			} catch (err) {
				if ((err as Error).name === "AbortError") {
				 
					return null;
				}
				console.error("Error fetching general insights:", err);
				throw err;
			}
		},
		onSuccess: (reader) => {
			if (reader === null) return; // Request was aborted

			let accumulatedContent = "";

			async function readStream() {
				try {
					if (!readerRef.current) return; // Ensure reader ref is still valid
					const { done, value } = await readerRef.current.read();

					if (done) {
						// When stream is done, set the final content
						cleanup();
						setInsights(accumulatedContent);
						setCachedInsights(accumulatedContent);
						setIsLoading(false);
						setIsStreaming(false);
						hasFetchedRef.current = true;
						return;
					}

					const chunk = new TextDecoder("utf-8").decode(value);
					// Remove the "data:" prefix and handle SSE format
					const cleanedChunk = chunk
						.replace(/^data:\s*/gm, "")
						.replace(/\n\n/g, "\n")
						.trim();

					if (cleanedChunk) {
						// Update the accumulated content
						accumulatedContent += cleanedChunk;

						// Update the streaming text directly with the new chunk
						// This creates the streaming effect as each chunk arrives
						setStreamingText((prev) => prev + cleanedChunk);
					}

					// Continue reading
					readStream();
				} catch (err) {
					if (
						(err as Error).name === "AbortError" ||
						(err as Error).message.includes("aborted")
					) {
					 
						return;
					}

					console.error("Error reading stream:", err);
					setError(err instanceof Error ? err.message : String(err));
					setIsLoading(false);
					setIsStreaming(false);
					hasFetchedRef.current = true;
					readerRef.current = null;
				}
			}

			readStream();
		},
		onError: (err) => {
			if ((err as Error).name === "AbortError") {
			 
				return;
			}

			setError(err instanceof Error ? err.message : String(err));
			setIsLoading(false);
			setIsStreaming(false);
			hasFetchedRef.current = true;
		},
	});

	// Fetch data only once when the component mounts
	useEffect(() => {
		// If we already have cached insights, use them
		if (cachedInsights && !useStreaming) {
			setInsights(cachedInsights);
		}

		// Only fetch if we haven't already
		if (!hasFetchedRef.current) {
			if (useStreaming) {
				fetchStreamingInsights();
			} else {
				fetchNonStreamingInsights();
			}
		}

		// Cleanup function to abort any ongoing requests when component unmounts
		return cleanup;
	}, [useStreaming, cachedInsights]); // Dependency array includes useStreaming to refetch on mode change

	// Function to manually refresh the data
	const refresh = () => {
		hasFetchedRef.current = false;
		if (useStreaming) {
			fetchStreamingInsights();
		} else {
			fetchNonStreamingInsights();
		}
	};

	return {
		insights: isStreaming ? streamingText : insights,
		isLoading,
		isStreaming,
		error,
		refresh,
	};
}
// Generic hook for structured insights (strengths/improvements)
function useStructuredInsights(type: InsightsType, useStreaming = false) {
	const [insights, setInsights] = useState<Insight[]>([]);
	const [rawStreamingContent, setRawStreamingContent] = useState("");
	const [isLoading, setIsLoading] = useState(false);
	const [isStreaming, setIsStreaming] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [cachedInsights, setCachedInsights] = useLocalStorage(
		`cached-${type}`,
		"[]"
	);
	const hasFetchedRef = useRef(false);
	const abortControllerRef = useRef<AbortController | null>(null);
	const readerRef = useRef<ReadableStreamDefaultReader<Uint8Array> | null>(
		null
	);

	// Cleanup function to abort any ongoing requests
	const cleanup = () => {
		if (abortControllerRef.current) {
			abortControllerRef.current.abort();
			abortControllerRef.current = null;
		}

		if (readerRef.current) {
			readerRef.current.cancel().catch(console.error);
			readerRef.current = null;
		}
	};

	// Mutation for non-streaming fetch
	const { mutate: fetchNonStreamingInsights } = useMutation({
		mutationFn: async () => {
			setIsLoading(true);
			setError(null);

			// Create a new AbortController for this request
			cleanup();
			abortControllerRef.current = new AbortController();
			try {
				// Pass only the type parameter as the function expects only 1 argument
				const response = await insightsApi.getInsights(type,abortControllerRef.current);
				return response;
			} catch (err) {
				if ((err as Error).name === "AbortError") {
				 
					return null;
				}
				console.error(`Error fetching ${type}:`, err);
				throw err;
			}
		},
		onSuccess: (data) => {
			if (data === null) return; // Request was aborted

			try {
				const parsedInsightsData = parseInsights(data);
				setInsights(parsedInsightsData);
				setCachedInsights(JSON.stringify(parsedInsightsData));
			} catch (e) {
				console.error(`Error parsing ${type} data:`, e);
				setError(`Failed to parse ${type} data`);
			}
			setIsLoading(false);
			hasFetchedRef.current = true;
		},
		onError: (err) => {
			if ((err as Error).name === "AbortError") {
			 
				return;
			}

			setError(err instanceof Error ? err.message : String(err));
			setIsLoading(false);
			hasFetchedRef.current = true;
		},
	});

	// Mutation for streaming fetch
	const { mutate: fetchStreamingInsights } = useMutation({
		mutationFn: async () => {
			setIsLoading(true);
			setIsStreaming(true);
			setError(null);
			setRawStreamingContent("");

			// Create a new AbortController for this request
			cleanup();
			abortControllerRef.current = new AbortController();

			try {
				const response = await insightsApi.streamInsights(type);

				// Handle streaming content
				if (!response.body) {
					throw new Error("No response body");
				}

				const reader = response.body.getReader();
				readerRef.current = reader;
				return reader;
			} catch (err) {
				if ((err as Error).name === "AbortError") {
				 
					return null;
				}
				console.error(`Error fetching ${type}:`, err);
				throw err;
			}
		},
		onSuccess: (reader) => {
			if (reader === null) return; // Request was aborted

			let accumulatedContent = "";

			async function readStream() {
				try {
					if (reader === null) return; // Ensure reader is not null
					const { done, value } = await reader.read();

					if (done) {
						try {
							// Parse the complete JSON when stream ends
							const parsedContent = parseInsights(accumulatedContent);
							setInsights(parsedContent);
							setCachedInsights(JSON.stringify(parsedContent));
						} catch (e) {
							console.error(`Error parsing ${type} stream:`, e);
							setError(`Failed to parse ${type} stream`);
						}

						setIsLoading(false);
						setIsStreaming(false);
						hasFetchedRef.current = true;
						readerRef.current = null;
						return;
					}

					const chunk = new TextDecoder("utf-8").decode(value);
					// Remove the "data:" prefix for display
					const cleanedChunk = chunk.replace(/^data:\s*/gm, "");

					// Update the raw streaming content for immediate display
					accumulatedContent += cleanedChunk;
					setRawStreamingContent(accumulatedContent);

					// Try to parse accumulated JSON if it looks complete
					try {
						if (
							accumulatedContent.trim().startsWith("[") &&
							accumulatedContent.trim().endsWith("]")
						) {
							const parsed = safeJsonParse(accumulatedContent);
							if (parsed && Array.isArray(parsed)) {
								setInsights(parsed);
							}
						}
					} catch {
						// Ignore parsing errors during streaming
					}

					// Continue reading
					readStream();
				} catch (err) {
					if (
						(err as Error).name === "AbortError" ||
						(err as Error).message.includes("aborted")
					) {
					 
						return;
					}

					console.error("Error reading stream:", err);
					setError(err instanceof Error ? err.message : String(err));
					setIsLoading(false);
					setIsStreaming(false);
					hasFetchedRef.current = true;
					readerRef.current = null;
				}
			}

			readStream();
		},
		onError: (err) => {
			if ((err as Error).name === "AbortError") {
			 
				return;
			}

			setError(err instanceof Error ? err.message : String(err));
			setIsLoading(false);
			setIsStreaming(false);
			hasFetchedRef.current = true;
		},
	});

	// Fetch data only once when the component mounts
	useEffect(() => {
		// If we already have cached insights, use them
		if (cachedInsights && cachedInsights !== "[]") {
			try {
				const parsed = JSON.parse(cachedInsights);
				setInsights(parsed);
			} catch (e) {
				console.error(`Error parsing cached ${type}:`, e);
			}
		}

		// Only fetch if we haven't already
		if (!hasFetchedRef.current) {
			if (useStreaming) {
				fetchStreamingInsights();
			} else {
				fetchNonStreamingInsights();
			}
		}

		// Cleanup function to abort any ongoing requests when component unmounts
		return cleanup;
	}, []); // Empty dependency array to run only once

	// Function to manually refresh the data
	const refresh = () => {
		hasFetchedRef.current = false;
		if (useStreaming) {
			fetchStreamingInsights();
		} else {
			fetchNonStreamingInsights();
		}
	};

	return {
		insights,
		rawStreamingContent,
		isLoading,
		isStreaming,
		error,
		refresh,
	};
}

// Hook for strengths
export function useStrengths(useStreaming = false) {
	return useStructuredInsights("strengths", useStreaming);
}

// Hook for improvements
export function useImprovements(useStreaming = false) {
	return useStructuredInsights("improvements", useStreaming);
}
