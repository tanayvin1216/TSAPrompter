import { useEffect, useState } from 'react'
import type { GestureType } from '../utils/gestureClassifier'

interface GestureIndicatorProps {
  gesture: GestureType
  // How many ms to show the badge. Defaults to 2000.
  displayMs?: number
}

// Maps each gesture to a display label and consequence description
const GESTURE_LABELS: Record<NonNullable<GestureType>, { gesture: string; consequence: string }> = {
  wave: { gesture: 'WAVE', consequence: 'PAUSED' },
  thumbsUp: { gesture: 'THUMBS UP', consequence: 'RESUMED' },
  swipeLeft: { gesture: 'SWIPE LEFT', consequence: 'SPEED −0.5×' },
  swipeRight: { gesture: 'SWIPE RIGHT', consequence: 'SPEED +0.5×' },
}

export default function GestureIndicator({
  gesture,
  displayMs = 2000,
}: GestureIndicatorProps) {
  const [visible, setVisible] = useState(false)
  const [displayedGesture, setDisplayedGesture] = useState<GestureType>(null)

  useEffect(() => {
    if (gesture === null) return

    setDisplayedGesture(gesture)
    setVisible(true)

    const timerId = setTimeout(() => {
      setVisible(false)
    }, displayMs)

    return () => { clearTimeout(timerId) }
  }, [gesture, displayMs])

  if (!visible || displayedGesture === null) return null

  const labels = GESTURE_LABELS[displayedGesture]

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: 'fixed',
        top: '116px',  // Below VoiceCommandIndicator (at 80px)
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
        GESTURE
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
        {labels.gesture}
      </span>
      <span
        style={{
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: '11px',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: '#00D4FF',
        }}
      >
        — {labels.consequence}
      </span>
    </div>
  )
}
