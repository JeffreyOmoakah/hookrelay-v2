"use client"

import CodeMirror from "@uiw/react-codemirror"
import { json } from "@codemirror/lang-json"
import { EditorView } from "@codemirror/view"
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language"
import { tags as t } from "@lezer/highlight"

// Dark syntax highlighting — without this the default (light) highlight style
// renders JSON property names in near-black on the dark background.
const jsonHighlight = HighlightStyle.define([
  { tag: t.propertyName, color: "#7dd3fc" },
  { tag: t.string, color: "#a7f3d0" },
  { tag: t.number, color: "#fbbf24" },
  { tag: [t.bool, t.null], color: "#f472b6" },
  { tag: [t.punctuation, t.bracket, t.brace], color: "#9ca3af" },
  { tag: t.separator, color: "#9ca3af" },
])

const darkTheme = EditorView.theme(
  {
    "&": {
      backgroundColor: "#1a1a1a",
      color: "#fafafa",
      fontSize: "13px",
    },
    ".cm-content": {
      caretColor: "#0070f3",
      fontFamily: "var(--font-mono), monospace",
    },
    ".cm-gutters": {
      backgroundColor: "#1a1a1a",
      color: "#52525b",
      border: "none",
    },
    ".cm-activeLine": {
      backgroundColor: "#1f1f1f40",
    },
    ".cm-activeLineGutter": {
      backgroundColor: "#1f1f1f40",
    },
    "&.cm-focused .cm-cursor": {
      borderLeftColor: "#0070f3",
    },
    "&.cm-focused .cm-selectionBackground, .cm-selectionBackground": {
      backgroundColor: "#0070f320",
    },
  },
  { dark: true }
)

interface PayloadEditorProps {
  value: string
  onChange?: (value: string) => void
  readOnly?: boolean
  className?: string
}

export function PayloadEditor({
  value,
  onChange,
  readOnly = false,
  className,
}: PayloadEditorProps) {
  return (
    <div className={className}>
      <CodeMirror
        value={value}
        onChange={onChange}
        extensions={[json(), darkTheme, syntaxHighlighting(jsonHighlight)]}
        editable={!readOnly}
        basicSetup={{
          lineNumbers: true,
          foldGutter: true,
          highlightActiveLineGutter: true,
          highlightActiveLine: true,
        }}
        minHeight="200px"
        maxHeight="400px"
      />
    </div>
  )
}
