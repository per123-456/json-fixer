import React, { useState } from 'react'
import ReactDOM from 'react-dom/client'
import './style.css'

function JsonFormatterApp() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [copyLabel, setCopyLabel] = useState('Copy to clipboard')

  const normalizeJson = (value: string) =>
    value
      .replace(/'([^'\\]*(?:\\.[^'\\]*)*)'/g, (_, content: string) => {
        const escaped = content.replace(/"/g, '\\"')
        return `"${escaped}"`
      })
      .replace(/([{,]\s*)([A-Za-z_$][\w$-]*)(\s*:)/g, '$1"$2"$3')
      .replace(/,\s*([}\]])/g, '$1')

  const formatParseError = (value: string, parseError: unknown) => {
    const message = parseError instanceof Error ? parseError.message : 'Unknown JSON parse error'
    const positionMatch = message.match(/position (\d+)/i)
    const position = positionMatch ? Number(positionMatch[1]) : null

    let hint = 'Check for a missing value, quote, bracket, or extra comma.'

    if (/unexpected token/i.test(message)) {
      hint = 'Unexpected token. This usually means an extra comma, quote, or bracket mismatch.'
    } else if (/unterminated string/i.test(message)) {
      hint = 'Unterminated string. Check for a missing closing quote.'
    } else if (/expected property name/i.test(message)) {
      hint = 'Expected a property name. Check object keys and commas.'
    } else if (/expected ',' or '}'/i.test(message)) {
      hint = 'Missing comma or closing brace in an object.'
    } else if (/expected ',' or ']'/i.test(message)) {
      hint = 'Missing comma or closing bracket in an array.'
    } else if (/unexpected end/i.test(message)) {
      hint = 'Unexpected end of input. The JSON may be incomplete.'
    }

    if (position === null) {
      return `Unable to parse JSON. ${hint} ${message}`
    }

    const start = Math.max(0, position - 20)
    const end = Math.min(value.length, position + 20)
    const snippet = value.slice(start, end).replace(/\s+/g, ' ').trim()

    return `Unable to parse JSON at position ${position}. ${hint} Near: "${snippet || value.slice(0, 40)}"`
  }

  const handleFormat = () => {
    setCopyLabel('Copy to clipboard')
    const normalizedInput = normalizeJson(input)

    try {
      const parsed = JSON.parse(normalizedInput)
      setOutput(JSON.stringify(parsed, null, 2))
      setError('')
    } catch (parseError) {
      setOutput('')
      setError(formatParseError(normalizedInput, parseError))
    }
  }

  const handleCopy = async () => {
    if (!output) {
      return
    }

    try {
      await navigator.clipboard.writeText(output)
      setCopyLabel('Copied')
    } catch {
      setCopyLabel('Copy failed')
    }
  }

  return (
    <main className="app-shell">
      <section className="app-card">
        <div className="heading">
          <p className="eyebrow">JSON Cleaner Tool</p>
          <h1>Fix broken JSON instantly.</h1>
          <p className="intro">
            Paste broken JSON and get valid, formatted output in one click. Handles common
            issues automatically.
          </p>
        </div>

        <div className="editor-grid">
          <label className="panel">
            <span className="panel-title">Input JSON</span>
            <textarea
              className="editor"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder='{"name":"Ada","roles":["admin","editor"]}'
              spellCheck={false}
            />
          </label>

          <label className="panel">
            <span className="panel-title">Formatted output</span>
            <textarea
              className="editor output"
              value={output}
              readOnly
              placeholder="Formatted JSON will appear here"
              spellCheck={false}
            />
          </label>
        </div>

        <div className="actions">
          <button type="button" className="primary-button" onClick={handleFormat}>
            Format JSON
          </button>
          <button
            type="button"
            className="secondary-button"
            onClick={handleCopy}
            disabled={!output}
          >
            {copyLabel}
          </button>
        </div>

        <p className={`status-message ${error ? 'error' : 'hint'}`}>
          {error || 'Click "Format JSON" to pretty-print valid JSON with two-space indentation.'}
        </p>
      </section>
    </main>
  )
}

ReactDOM.createRoot(document.querySelector('#app') as HTMLElement).render(
  <React.StrictMode>
    <JsonFormatterApp />
  </React.StrictMode>,
)
