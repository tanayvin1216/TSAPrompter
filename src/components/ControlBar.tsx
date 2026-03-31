interface ControlBarProps {
  speed: number
  fontSize: number
  onSpeedUp: () => void
  onSpeedDown: () => void
  onFontIncrease: () => void
  onFontDecrease: () => void
}

const BUTTON_BASE: React.CSSProperties = {
  padding: '4px 10px',
  backgroundColor: 'transparent',
  border: '1px solid #2A2A3E',
  borderRadius: '2px',
  color: '#E0E0E0',
  fontFamily: '"JetBrains Mono", "Courier New", monospace',
  fontSize: '12px',
  cursor: 'pointer',
  lineHeight: 1,
}

const LABEL_STYLE: React.CSSProperties = {
  fontFamily: '"Space Grotesk", Arial, sans-serif',
  fontSize: '10px',
  letterSpacing: '0.10em',
  textTransform: 'uppercase',
  color: '#666680',
}

const VALUE_STYLE: React.CSSProperties = {
  fontFamily: '"JetBrains Mono", "Courier New", monospace',
  fontSize: '13px',
  color: '#F5A623',
  minWidth: '52px',
  textAlign: 'center',
}

function ControlGroup({
  label,
  value,
  onDecrease,
  decreaseLabel,
  onIncrease,
  increaseLabel,
  isFirst = false,
}: {
  label: string
  value: string
  onDecrease: () => void
  decreaseLabel: string
  onIncrease: () => void
  increaseLabel: string
  isFirst?: boolean
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        borderLeft: isFirst ? 'none' : '1px solid #2A2A3E',
        paddingLeft: isFirst ? '0' : '16px',
      }}
    >
      <span style={LABEL_STYLE}>{label}</span>
      <button
        onClick={onDecrease}
        style={BUTTON_BASE}
        aria-label={decreaseLabel}
      >
        −
      </button>
      <span style={VALUE_STYLE}>{value}</span>
      <button
        onClick={onIncrease}
        style={BUTTON_BASE}
        aria-label={increaseLabel}
      >
        +
      </button>
    </div>
  )
}

export default function ControlBar({
  speed,
  fontSize,
  onSpeedUp,
  onSpeedDown,
  onFontIncrease,
  onFontDecrease,
}: ControlBarProps) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0',
        padding: '8px 24px',
        backgroundColor: '#12121F',
        borderTop: '1px solid #2A2A3E',
        height: '48px',
      }}
      aria-label="Teleprompter controls"
    >
      <ControlGroup
        label="Speed"
        value={`${speed.toFixed(2)}x`}
        onDecrease={onSpeedDown}
        decreaseLabel="Decrease speed"
        onIncrease={onSpeedUp}
        increaseLabel="Increase speed"
        isFirst
      />
      <ControlGroup
        label="Font"
        value={`${fontSize}px`}
        onDecrease={onFontDecrease}
        decreaseLabel="Decrease font size"
        onIncrease={onFontIncrease}
        increaseLabel="Increase font size"
      />
    </div>
  )
}
