import { Loader2 } from "lucide-react"

interface StreamingIndicatorProps {
  isStreaming: boolean
  isLoading?: boolean
}

export function StreamingIndicator({ isStreaming, isLoading }: StreamingIndicatorProps) {
  if (!isStreaming && !isLoading) return null

  return (
    <div className="flex items-center space-x-2">
      <Loader2 className="h-4 w-4 animate-spin" />
      <span className="text-xs font-medium">{isStreaming ? "Streaming data..." : "Loading..."}</span>
    </div>
  )
}
