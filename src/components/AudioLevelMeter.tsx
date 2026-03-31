const SEGMENT_COUNT = 8
const AMBER = '#F5A623'
const INACTIVE_BAR = '#1A1A2E'

interface AudioLevelMeterProps {
  volumeLevel: number   // 0 to 1
  isActive: boolean
}

export default function AudioLevelMeter({ volumeLevel, isActive }: AudioLevelMeterProps) {
  const litCount = isActive ? Math.round(volumeLevel * SEGMENT_COUNT) : 0
  const volumePercent = Math.round(volumeLevel * 100)

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        borderLeft: '1px solid #2A2A3E',
        paddingLeft: '16px',
      }}
    >
      {/* Label */}
      <span
        style={{
          fontFamily: '"Space Grotesk", Arial, sans-serif',
          fontSize: '10px',
          letterSpacing: '0.10em',
          textTransform: 'uppercase',
          color: '#666680',
        }}
      >
        Mic
      </span>

      {/* Vertical bar segments */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: '2px',
          height: '24px',
        }}
      >
        {Array.from({ length: SEGMENT_COUNT }, (_, i) => {
          const isLit = i < litCount
          const barHeight = 4 + Math.round(i * 2.5) // integer heights for crisp CRT rendering
          return (
            <div
              key={i}
              data-bar-segment
              style={{
                width: '4px',
                height: `${barHeight}px`,
                backgroundColor: isLit ? AMBER : INACTIVE_BAR,
                transition: 'background-color 60ms linear',
              }}
            />
          )
        })}
      </div>

      {/* Numeric readout */}
      <span
        style={{
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: '10px',
          color: isActive ? AMBER : '#444460',
          letterSpacing: '0.06em',
          minWidth: '32px',
        }}
      >
        {volumePercent}%
      </span>
    </div>
  )
}
