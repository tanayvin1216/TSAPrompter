import type { FeatureState } from '../types'

type FeatureKey = keyof FeatureState

interface FeatureConfig {
  key: FeatureKey
  label: string
}

const FEATURES: FeatureConfig[] = [
  { key: 'eyeTracking', label: 'Eye Tracking' },
  { key: 'voiceCommands', label: 'Voice Commands' },
  { key: 'handGestures', label: 'Hand Gestures' },
  { key: 'speechPacedScroll', label: 'Speech-Paced Scroll' },
]

interface FeatureTogglePanelProps {
  features: FeatureState
  onToggle: (key: FeatureKey) => void
}

const STATUS_COLORS: Record<string, string> = {
  inactive: '#E0E0E0',
  active: '#00FF88',
  unsupported: '#FF3B3B',
  calibrating: '#F5A623',
}

export default function FeatureTogglePanel({ features, onToggle }: FeatureTogglePanelProps) {
  return (
    <aside
      style={{
        backgroundColor: '#12121F',
        border: '1px solid #2A2A3E',
        padding: '16px',
        minWidth: '220px',
      }}
    >
      <h2
        style={{
          fontFamily: '"Space Grotesk", Arial, sans-serif',
          fontSize: '11px',
          fontWeight: 600,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: '#F5A623',
          marginBottom: '12px',
        }}
      >
        Features
      </h2>

      <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {FEATURES.map(({ key, label }) => {
          const status = features[key]
          const isUnsupported = status === 'unsupported'
          const isActive = status === 'active'

          return (
            <li
              key={key}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
              }}
            >
              <button
                aria-label={label}
                disabled={isUnsupported}
                onClick={() => onToggle(key)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  flex: 1,
                  background: 'none',
                  border: `1px solid ${isActive ? '#F5A623' : '#2A2A3E'}`,
                  borderRadius: '2px',
                  padding: '6px 10px',
                  cursor: isUnsupported ? 'not-allowed' : 'pointer',
                  opacity: isUnsupported ? 0.5 : 1,
                  color: '#E0E0E0',
                  fontFamily: '"Space Grotesk", Arial, sans-serif',
                  fontSize: '12px',
                  textAlign: 'left',
                  justifyContent: 'space-between',
                }}
              >
                <span>{label}</span>
                <span
                  style={{
                    fontFamily: '"JetBrains Mono", monospace',
                    fontSize: '10px',
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    color: STATUS_COLORS[status] ?? '#E0E0E0',
                  }}
                >
                  {status}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </aside>
  )
}
