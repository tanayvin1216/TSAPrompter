import { useEffect, useState } from 'react'
import type { VoiceCommand } from '../hooks/useVoiceCommands'

interface VoiceCommandIndicatorProps {
  lastCommand: VoiceCommand | null
  // How many ms to show the badge. Defaults to 2000.
  displayMs?: number
}

export default function VoiceCommandIndicator({
  lastCommand,
  displayMs = 2000,
}: VoiceCommandIndicatorProps) {
  const [visible, setVisible] = useState(false)
  const [displayedCommand, setDisplayedCommand] = useState<VoiceCommand | null>(null)

  useEffect(() => {
    if (lastCommand === null) return

    setDisplayedCommand(lastCommand)
    setVisible(true)

    const timerId = setTimeout(() => {
      setVisible(false)
    }, displayMs)

    return () => { clearTimeout(timerId) }
  }, [lastCommand, displayMs])

  if (!visible || displayedCommand === null) return null

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: 'fixed',
        top: '80px',
        right: '24px',
        zIndex: 1000,
        backgroundColor: '#12121F',
        border: '1px solid #F5A623',
        padding: '8px 16px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        boxShadow: '0 0 8px rgba(245, 166, 35, 0.3)',
      }}
    >
      {/* Mic icon indicator */}
      <span
        aria-hidden="true"
        style={{
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: '10px',
          color: '#F5A623',
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
        }}
      >
        CMD
      </span>
      <span
        style={{
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: '14px',
          fontWeight: 600,
          letterSpacing: '0.10em',
          textTransform: 'uppercase',
          color: '#FFFFFF',
        }}
      >
        {displayedCommand}
      </span>
    </div>
  )
}
