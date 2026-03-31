import { useEffect } from 'react'

interface UseKeyboardControlsProps {
  isActive: boolean
  isPlaying: boolean
  onSpeedUp: () => void
  onSpeedDown: () => void
  onFontIncrease: () => void
  onFontDecrease: () => void
  onPause: () => void
  onResume: () => void
  onRestart: () => void
}

export function useKeyboardControls({
  isActive,
  isPlaying,
  onSpeedUp,
  onSpeedDown,
  onFontIncrease,
  onFontDecrease,
  onPause,
  onResume,
  onRestart,
}: UseKeyboardControlsProps): void {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore keypresses while user is typing in an input/textarea
      const target = e.target as HTMLElement
      if (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT') return

      if (!isActive) return

      switch (e.key) {
        case 'ArrowUp':
          e.preventDefault()
          onSpeedUp()
          break
        case 'ArrowDown':
          e.preventDefault()
          onSpeedDown()
          break
        case '[':
          e.preventDefault()
          onFontDecrease()
          break
        case ']':
          e.preventDefault()
          onFontIncrease()
          break
        case ' ':
          e.preventDefault()
          if (isPlaying) {
            onPause()
          } else {
            onResume()
          }
          break
        case 'r':
        case 'R':
          e.preventDefault()
          onRestart()
          break
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isActive, isPlaying, onSpeedUp, onSpeedDown, onFontIncrease, onFontDecrease, onPause, onResume, onRestart])
}
