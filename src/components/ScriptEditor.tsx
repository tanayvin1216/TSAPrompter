interface ScriptEditorProps {
  script: string
  onChange: (value: string) => void
  onLaunch: () => void
}

export default function ScriptEditor({ script, onChange, onLaunch }: ScriptEditorProps) {
  const canLaunch = script.trim().length > 0

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        height: '100%',
      }}
    >
      <textarea
        value={script}
        onChange={e => onChange(e.target.value)}
        placeholder="// PASTE SCRIPT — TELEPROMPTER STANDBY"
        style={{
          flex: 1,
          minHeight: '400px',
          backgroundColor: '#12121F',
          border: '1px solid #2A2A3E',
          borderRadius: '2px',
          color: '#E0E0E0',
          fontFamily: '"JetBrains Mono", "Courier New", monospace',
          fontSize: '16px',
          lineHeight: 1.7,
          padding: '16px',
          resize: 'none',
          outline: 'none',
          width: '100%',
        }}
        onFocus={e => { e.target.style.borderColor = '#F5A623' }}
        onBlur={e => { e.target.style.borderColor = '#2A2A3E' }}
      />

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button
          onClick={onLaunch}
          disabled={!canLaunch}
          style={{
            padding: '10px 32px',
            backgroundColor: canLaunch ? '#F5A623' : '#2A2A3E',
            color: canLaunch ? '#0A0A0A' : '#E0E0E080',
            border: 'none',
            borderRadius: '2px',
            fontFamily: '"Space Grotesk", Arial, sans-serif',
            fontSize: '13px',
            fontWeight: 700,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            cursor: canLaunch ? 'pointer' : 'not-allowed',
          }}
        >
          Launch
        </button>
      </div>
    </div>
  )
}
