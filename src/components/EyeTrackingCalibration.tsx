import { useEffect } from 'react'

export interface CalibrationPoint {
  x: number  // percentage of screen width (0-100)
  y: number  // percentage of screen height (0-100)
}

// Default 9-point grid: 3x3 at 10%, 50%, 90% positions
const DEFAULT_CALIBRATION_POINTS: CalibrationPoint[] = [
  { x: 10, y: 10 }, { x: 50, y: 10 }, { x: 90, y: 10 },
  { x: 10, y: 50 }, { x: 50, y: 50 }, { x: 90, y: 50 },
  { x: 10, y: 90 }, { x: 50, y: 90 }, { x: 90, y: 90 },
]

const TOTAL_POINTS = 9

interface EyeTrackingCalibrationProps {
  progress: number
  points?: CalibrationPoint[]
  onPointClick: (x: number, y: number) => void
  onComplete: () => void
}

export default function EyeTrackingCalibration({
  progress,
  points = DEFAULT_CALIBRATION_POINTS,
  onPointClick,
  onComplete,
}: EyeTrackingCalibrationProps) {
  // Notify parent when calibration is complete
  useEffect(() => {
    if (progress >= TOTAL_POINTS) {
      onComplete()
    }
  }, [progress, onComplete])

  const handlePointClick = (point: CalibrationPoint, index: number) => {
    // Only allow clicking the currently active point (next one to calibrate)
    if (index !== progress) return
    // Convert percentage to absolute screen coordinates for WebGazer
    const screenX = (point.x / 100) * window.innerWidth
    const screenY = (point.y / 100) * window.innerHeight
    onPointClick(screenX, screenY)
  }

  return (
    <div
      role="region"
      aria-label="Eye tracking calibration"
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: '#0A0A0A',
        zIndex: 100,
        fontFamily: '"JetBrains Mono", "Courier New", monospace',
      }}
    >
      {/* Header instructions */}
      <div
        style={{
          position: 'absolute',
          top: '24px',
          left: '50%',
          transform: 'translateX(-50%)',
          textAlign: 'center',
          zIndex: 101,
        }}
      >
        <p
          style={{
            color: '#F5A623',
            fontSize: '13px',
            fontWeight: 700,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            marginBottom: '8px',
          }}
        >
          CALIBRATING {progress} / {TOTAL_POINTS}
        </p>
        <p
          style={{
            color: '#E0E0E0',
            fontSize: '12px',
            letterSpacing: '0.06em',
          }}
        >
          Look at each amber dot and click it — work through them in order.
        </p>
      </div>

      {/* Progress bar */}
      <div
        style={{
          position: 'absolute',
          top: '80px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '200px',
          height: '2px',
          backgroundColor: '#1A1A2E',
          border: '1px solid #2A2A3E',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${(progress / TOTAL_POINTS) * 100}%`,
            backgroundColor: '#F5A623',
            transition: 'width 150ms ease',
          }}
        />
      </div>

      {/* Calibration points grid */}
      {points.map((point, index) => {
        const isCompleted = index < progress
        const isActive = index === progress

        return (
          <button
            key={index}
            aria-label={isActive ? 'Active calibration point' : 'Calibration point'}
            onClick={() => handlePointClick(point, index)}
            style={{
              position: 'absolute',
              left: `${point.x}%`,
              top: `${point.y}%`,
              transform: 'translate(-50%, -50%)',
              width: isActive ? '24px' : '16px',
              height: isActive ? '24px' : '16px',
              borderRadius: '50%',
              backgroundColor: isCompleted ? '#00FF88' : isActive ? '#F5A623' : '#1A1A2E',
              border: `2px solid ${isCompleted ? '#00FF88' : isActive ? '#F5A623' : '#2A2A3E'}`,
              cursor: isActive ? 'crosshair' : 'default',
              padding: 0,
              animation: isActive ? 'calibration-pulse 1s ease-in-out infinite' : 'none',
              // Amber glow on active point
              boxShadow: isActive ? '0 0 12px rgba(245,166,35,0.6)' : 'none',
              outline: 'none',
              transition: 'width 150ms, height 150ms, background-color 150ms',
            }}
          />
        )
      })}

      {/* CSS for pulsing animation */}
      <style>{`
        @keyframes calibration-pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>
    </div>
  )
}
