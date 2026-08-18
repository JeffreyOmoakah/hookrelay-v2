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
    <div className="overflow-hidden rounded-md bg-[var(--ink)] shadow-level-4">
      <div className="flex items-center gap-2 border-b border-white/10 bg-[var(--ink)] px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <div className="size-3 rounded-full bg-[#ff5f57]" />
          <div className="size-3 rounded-full bg-[#febc2e]" />
          <div className="size-3 rounded-full bg-[#28c840]" />
        </div>
        <span className="caption-mono ml-2 uppercase tracking-widest text-white/30">
          Terminal
        </span>
      </div>

      <div className="relative overflow-hidden p-5 code-text leading-relaxed text-white/80">
        <div className="relative">
          {lineStates.map((line, i) => (
            <div key={i} className="flex">
              {i === 0 ? (
                <>
                  <span className="select-none text-[var(--cyan)]">$&nbsp;</span>
                  <span className="text-white/60">{line.slice(2)}</span>
                </>
              ) : (
                <span className="text-white/60">{line}</span>
              )}
            </div>
          ))}

          {isTyping && (
            <span className="animate-blink select-none font-bold text-[var(--cyan)]">
              {activeChar > 0 || activeLine > 0 ? "" : "$ "}▋
            </span>
          )}
        </div>

        {showResponse && (
          <div className="mt-4 animate-fade-in">
            <div className="flex flex-wrap items-center gap-1">
              <span className="text-[var(--cyan)]">✓</span>
              <span className="text-[var(--cyan)]">Captured</span>
              <span className="ml-2 text-white">payment.failed</span>
              <span className="ml-2 text-white/40">[142ms]</span>
              <span className="ml-1 text-white/40">POST /hooks/abc123xyz</span>
            </div>
          </div>
        )}

        {showResponse && (
          <span className="mt-2 inline-block h-[18px] w-[9px] animate-blink bg-[var(--cyan)]/70" />
        )}

        {!showResponse && !isTyping && (
          <span className="mt-1 inline-block h-[18px] w-[9px] animate-blink bg-[var(--cyan)]/70" />
        )}
      </div>
    </div>
  )
}
