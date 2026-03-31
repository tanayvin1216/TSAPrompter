import { useState } from 'react'
import type { SavedScript } from '../types'

interface ScriptManagerProps {
  scripts: SavedScript[]
  currentScript: string
  onSave: (name: string) => void
  onLoad: (id: string) => void
  onDelete: (id: string) => void
  onExport: () => void
}

const LABEL_STYLE: React.CSSProperties = {
  fontFamily: '"Space Grotesk", Arial, sans-serif',
  fontSize: '10px',
  letterSpacing: '0.10em',
  textTransform: 'uppercase',
  color: '#666680',
}

const BUTTON_PRIMARY: React.CSSProperties = {
  padding: '5px 14px',
  backgroundColor: 'transparent',
  border: '1px solid #F5A623',
  borderRadius: '2px',
  color: '#F5A623',
  fontFamily: '"Space Grotesk", Arial, sans-serif',
  fontSize: '11px',
  fontWeight: 600,
  letterSpacing: '0.10em',
  textTransform: 'uppercase',
  cursor: 'pointer',
}

const BUTTON_SECONDARY: React.CSSProperties = {
  padding: '5px 14px',
  backgroundColor: 'transparent',
  border: '1px solid #2A2A3E',
  borderRadius: '2px',
  color: '#E0E0E0',
  fontFamily: '"Space Grotesk", Arial, sans-serif',
  fontSize: '11px',
  fontWeight: 600,
  letterSpacing: '0.10em',
  textTransform: 'uppercase',
  cursor: 'pointer',
}

function formatTimestamp(isoString: string): string {
  try {
    return new Date(isoString).toLocaleString()
  } catch {
    return isoString
  }
}

export default function ScriptManager({
  scripts,
  onSave,
  onLoad,
  onDelete,
  onExport,
}: ScriptManagerProps) {
  const [scriptName, setScriptName] = useState('')

  const handleSave = () => {
    const trimmed = scriptName.trim()
    if (!trimmed) return
    onSave(trimmed)
    setScriptName('')
  }

  return (
    <div
      style={{
        backgroundColor: '#12121F',
        border: '1px solid #2A2A3E',
        borderRadius: '2px',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        minWidth: '280px',
      }}
    >
      {/* Save row */}
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <input
          type="text"
          value={scriptName}
          onChange={e => setScriptName(e.target.value)}
          placeholder="Script name..."
          style={{
            flex: 1,
            backgroundColor: '#0A0A0A',
            border: '1px solid #2A2A3E',
            borderRadius: '2px',
            color: '#E0E0E0',
            fontFamily: '"JetBrains Mono", "Courier New", monospace',
            fontSize: '12px',
            padding: '5px 8px',
            outline: 'none',
          }}
          onKeyDown={e => { if (e.key === 'Enter') handleSave() }}
        />
        <button onClick={handleSave} style={BUTTON_PRIMARY} aria-label="Save script">
          Save
        </button>
        <button onClick={onExport} style={BUTTON_SECONDARY} aria-label="Export script">
          Export
        </button>
      </div>

      {/* Script list */}
      <div>
        <p style={{ ...LABEL_STYLE, marginBottom: '8px' }}>Saved Scripts</p>
        {scripts.length === 0 ? (
          <p
            style={{
              fontFamily: '"JetBrains Mono", "Courier New", monospace',
              fontSize: '12px',
              color: '#444460',
              padding: '8px 0',
            }}
          >
            No saved scripts
          </p>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {scripts.map(script => (
              <li
                key={script.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '6px 8px',
                  border: '1px solid #2A2A3E',
                  borderRadius: '2px',
                  gap: '8px',
                }}
              >
                <button
                  onClick={() => onLoad(script.id)}
                  style={{
                    flex: 1,
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    textAlign: 'left',
                    padding: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '2px',
                  }}
                >
                  <span
                    style={{
                      fontFamily: '"Space Grotesk", Arial, sans-serif',
                      fontSize: '12px',
                      color: '#E0E0E0',
                      fontWeight: 500,
                    }}
                  >
                    {script.name}
                  </span>
                  <span
                    style={{
                      fontFamily: '"JetBrains Mono", "Courier New", monospace',
                      fontSize: '10px',
                      color: '#444460',
                    }}
                  >
                    {formatTimestamp(script.savedAt)}
                  </span>
                </button>
                <button
                  onClick={() => onDelete(script.id)}
                  aria-label={`Delete ${script.name}`}
                  style={{
                    background: 'none',
                    border: '1px solid #2A2A3E',
                    borderRadius: '2px',
                    color: '#FF3B3B',
                    fontFamily: '"JetBrains Mono", "Courier New", monospace',
                    fontSize: '10px',
                    cursor: 'pointer',
                    padding: '2px 6px',
                    flexShrink: 0,
                  }}
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
