"use client"

import { useEffect, useState } from "react"

interface StreamingTextProps {
  text: string
  isStreaming: boolean
  className?: string
}

export function StreamingText({ text, isStreaming, className = "" }: StreamingTextProps) {
  const [displayText, setDisplayText] = useState("")
  const [cursorVisible, setCursorVisible] = useState(true)

  // Blink cursor effect
  useEffect(() => {
    if (!isStreaming) return

    const interval = setInterval(() => {
      setCursorVisible((prev) => !prev)
    }, 500)

    return () => clearInterval(interval)
  }, [isStreaming])

  // Update display text when text changes
  useEffect(() => {
    setDisplayText(text)
  }, [text])

  return (
    <div className={className}>
      {displayText}
      {isStreaming && (
        <span
          className="inline-block w-[2px] h-[1em] bg-current ml-[1px] align-middle"
          style={{ opacity: cursorVisible ? 1 : 0 }}
        />
      )}
    </div>
  )
}
