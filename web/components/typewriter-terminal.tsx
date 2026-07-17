"use client"

import { useState, useEffect, useRef } from "react"

const COMMAND_LINES = [
  "$ curl -X POST https://hookrelay.dev/hooks/abc123xyz \\",
  `  -d '{"type":"payment.failed","amount":5000}'`,
]

export function TypewriterTerminal() {
  const [lineStates, setLineStates] = useState<string[]>([])
  const [activeLine, setActiveLine] = useState(0)
  const [activeChar, setActiveChar] = useState(0)
  const [typingDone, setTypingDone] = useState(false)
  const [showResponse, setShowResponse] = useState(false)
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>()

  useEffect(() => {
    const currentLineText = COMMAND_LINES[activeLine]
    if (!currentLineText) {
      setTypingDone(true)
      timeoutRef.current = setTimeout(() => setShowResponse(true), 700)
      return
    }

    if (activeChar <= currentLineText.length) {
      timeoutRef.current = setTimeout(
        () => {
          setLineStates((prev) => {
            const next = [...prev]
            next[activeLine] = currentLineText.slice(0, activeChar)
            return next
          })
          if (activeChar < currentLineText.length) {
            setActiveChar((c) => c + 1)
          } else {
            setActiveLine((l) => l + 1)
            setActiveChar(0)
          }
        },
        activeChar === 0 ? 400 : currentLineText[activeChar - 1] === " " ? 35 : 22 + Math.random() * 18
      )
    }

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [activeLine, activeChar])

  const isTyping = !typingDone

  return (
    <div className="rounded-lg border border-[#1f1f1f] bg-[#0a0a0a] shadow-[0_0_50px_rgba(34,197,94,0.04)] overflow-hidden">
      <div className="flex items-center gap-2 border-b border-[#1f1f1f] px-4 py-2.5 bg-[#0c0c0c]">
        <div className="flex items-center gap-1.5">
          <div className="h-3 w-3 rounded-full bg-[#ff5f57]" />
          <div className="h-3 w-3 rounded-full bg-[#febc2e]" />
          <div className="h-3 w-3 rounded-full bg-[#28c840]" />
        </div>
        <span className="ml-2 text-[10px] font-mono text-muted-foreground/30 tracking-widest uppercase">
          Terminal
        </span>
      </div>

      <div className="relative p-5 font-mono text-sm leading-relaxed overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none opacity-20"
          style={{
            background:
              "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.1) 2px, rgba(0,0,0,0.1) 4px)",
          }}
        />

        <div className="relative">
          {lineStates.map((line, i) => (
            <div key={i} className="flex">
              {i === 0 ? (
                <>
                  <span className="text-primary select-none">$&nbsp;</span>
                  <span className="text-muted-foreground">{line.slice(2)}</span>
                </>
              ) : (
                <span className="text-muted-foreground">{line}</span>
              )}
            </div>
          ))}

          {isTyping && (
            <span className="animate-blink text-primary font-bold select-none">
              {activeChar > 0 || activeLine > 0 ? "" : "$ "}▋
            </span>
          )}
        </div>

        {showResponse && (
          <div className="mt-4 animate-fade-in">
            <div className="flex items-center gap-1">
              <span className="text-primary font-bold">✓</span>
              <span className="text-primary">Captured</span>
              <span className="text-foreground ml-2">payment.failed</span>
              <span className="text-muted-foreground ml-2">[142ms]</span>
              <span className="text-muted-foreground ml-1">POST /hooks/abc123xyz</span>
            </div>
          </div>
        )}

        {showResponse && (
          <span className="mt-2 inline-block h-[18px] w-[9px] animate-blink bg-primary/70" />
        )}

        {!showResponse && !isTyping && (
          <span className="mt-1 inline-block h-[18px] w-[9px] animate-blink bg-primary/70" />
        )}
      </div>
    </div>
  )
}
