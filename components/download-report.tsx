"use client"

import { Download } from "lucide-react"
import { Button } from "@/components/ui/button"

interface DownloadReportProps {
  reportUrl: string
}

export function DownloadReport({ reportUrl }: DownloadReportProps) {
  return (
    <Button variant="outline" className="flex items-center gap-2" onClick={() => window.open(reportUrl, "_blank")}>
      <Download className="h-4 w-4" />
      <span>Download PDF Report</span>
    </Button>
  )
}
