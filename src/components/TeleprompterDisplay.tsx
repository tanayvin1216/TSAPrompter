import { useRef, useEffect } from 'react'
import { useScrollEngine } from '../hooks/useScrollEngine'

interface TeleprompterDisplayProps {
  script: string
  isPlaying: boolean
  scrollSpeed: number
  fontSize?: number
  onFinish: () => void
}

// Active line sits at the upper-third of the visible area
const ACTIVE_LINE_POSITION_RATIO = 0.33

export default function TeleprompterDisplay({
  script,
  isPlaying,
  scrollSpeed,
  fontSize = 32,
  onFinish,
}: TeleprompterDisplayProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)

  const { scrollOffset, reset, setContentHeight } = useScrollEngine({
    isPlaying,
    scrollSpeed,
    onFinish,
  })

  // Update content height when script changes
  useEffect(() => {
    if (contentRef.current) {
      setContentHeight(contentRef.current.scrollHeight)
    }
  }, [script, fontSize, setContentHeight])

  // Reset engine when restart is requested from parent (via isPlaying going true after Done)
  useEffect(() => {
    if (isPlaying) {
      reset()
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps — intentionally only on mount

  const lines = script.split('\n')

  // Determine which line is "active" based on scrollOffset
  const lineHeight = fontSize * 1.7
  const containerHeight = containerRef.current?.clientHeight ?? 600
  const activeLineY = containerHeight * ACTIVE_LINE_POSITION_RATIO
  const activeLine = Math.floor((scrollOffset + activeLineY) / lineHeight)

  return (
    <div
      ref={containerRef}
      style={{
        position: 'relative',
        overflow: 'hidden',
        height: '100%',
        minHeight: '500px',
        backgroundColor: '#0A0A0A',
      }}
    >
      <div
        ref={contentRef}
        data-testid="teleprompter-script"
        style={{
          transform: `translateY(calc(${containerHeight * ACTIVE_LINE_POSITION_RATIO}px - ${scrollOffset}px))`,
          willChange: 'transform',
          fontFamily: '"JetBrains Mono", "Courier New", monospace',
          fontSize: `${fontSize}px`,
          lineHeight: 1.7,
          padding: '0 48px',
        }}
      >
        {lines.map((line, index) => {
          const isActive = index === activeLine
          const isAbove = index < activeLine

          const opacity = isAbove ? 0.25 : 1
          const color = isActive ? '#F5A623' : '#E0E0E0'
          const boxShadow = isActive ? '0 0 8px rgba(245, 166, 35, 0.3)' : 'none'

          return (
            <p
              key={index}
              style={{
                margin: 0,
                padding: '0',
                opacity,
                color,
                boxShadow,
                transition: 'color 150ms ease, opacity 150ms ease',
                minHeight: `${lineHeight}px`,
                lineHeight: 1.7,
              }}
            >
              {line || '\u00A0'}
            </p>
          )
        })}
      </div>
    </div>
  )
}
