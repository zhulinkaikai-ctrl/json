import { useRef, useState } from 'react'
import { diagnoseJson, isWithinSizeLimit } from './lib/jsonDiagnostics'
import { repairSingleQuotes } from './lib/singleQuoteRepair'

const sample = `{\n  'name': 'Ada',\n  'message': 'JSON needs double quotes'\n}`

export default function SingleQuoteTool() {
  const [text, setText] = useState('')
  const [notice, setNotice] = useState('')
  const [original, setOriginal] = useState<string | null>(null)
  const editor = useRef<HTMLTextAreaElement>(null)
  const withinLimit = isWithinSizeLimit(text)
  const diagnostic = text.trim() && withinLimit ? diagnoseJson(text) : null

  function update(value: string) {
    setText(value)
    setNotice('')
    setOriginal(null)
  }

  function repair() {
    try {
      const fixed = repairSingleQuotes(text)
      setOriginal(text)
      setText(fixed)
      setNotice('Single quotes converted. The complete document passes JSON validation.')
    } catch {
      setNotice('Quote conversion alone could not produce valid JSON. Input was kept unchanged. Check for unclosed strings, unescaped apostrophes, missing commas, or other syntax errors.')
    }
  }

  function locate() {
    if (diagnostic?.status !== 'invalid') return
    editor.current?.focus()
    editor.current?.setSelectionRange(diagnostic.index, diagnostic.index + 1)
    if (editor.current) editor.current.scrollTop = Math.max(0, (diagnostic.line - 3) * 24)
  }

  return <section className="quote-tool" aria-labelledby="quote-tool-title">
    <p className="eyebrow">Fix it here</p>
    <h2 id="quote-tool-title">Convert single quotes to valid JSON</h2>
    <p>Paste your JSON to find the error and fix quoted keys and values. Everything runs in your browser.</p>
    <label htmlFor="quote-input">Your JSON</label>
    <textarea ref={editor} id="quote-input" value={text} onChange={event => update(event.target.value)}
      placeholder={sample} spellCheck={false} autoCapitalize="off" autoCorrect="off" aria-describedby="quote-status" />
    <div className="quote-actions">
      <button type="button" onClick={repair} disabled={!withinLimit || diagnostic?.status !== 'invalid' || diagnostic.category !== 'single_quotes'}>Fix single quotes</button>
      <button type="button" onClick={() => update(sample)}>Load example</button>
      <button type="button" onClick={() => update('')} disabled={!text}>Clear</button>
      {original !== null && <button type="button" onClick={() => update(original)}>Undo repair</button>}
    </div>
    <div id="quote-status" role="status" aria-live="polite" className={`quote-status ${diagnostic?.status ?? ''}`}>
      {!withinLimit ? 'Input exceeds 10 MB. Use a smaller document.' : !diagnostic ? 'Paste JSON above, or load the example to try a repair.' : diagnostic.status === 'valid' ? 'Valid JSON — validation passed.' : <>
        <strong>Line {diagnostic.line}, column {diagnostic.column}: {diagnostic.title}</strong>
        <p>{diagnostic.suggestion}</p>
        <button type="button" onClick={locate}>Show error in input</button>
      </>}
      {notice && <p>{notice}</p>}
    </div>
  </section>
}
