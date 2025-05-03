"use client"

import { RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useCacheClear } from "@/hooks/use-cache-clear"

export function RefreshButton() {
  const clearCache = useCacheClear()

  const handleRefresh = () => {
    clearCache()
    window.location.reload()
  }

  return (
    <Button variant="outline" size="sm" className="flex items-center gap-2" onClick={handleRefresh}>
      <RefreshCw className="h-4 w-4" />
      <span>Refresh Data</span>
    </Button>
  )
}
