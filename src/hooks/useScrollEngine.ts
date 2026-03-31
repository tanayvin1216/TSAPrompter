import { useRef, useState, useEffect, useCallback } from 'react'

interface UseScrollEngineProps {
  isPlaying: boolean
  scrollSpeed: number
  onFinish: () => void
}

interface UseScrollEngineReturn {
  scrollOffset: number
  reset: () => void
  setContentHeight: (height: number) => void
}

// Base pixels per second at 1.0x speed
const BASE_PIXELS_PER_SECOND = 60

export function useScrollEngine({
  isPlaying,
  scrollSpeed,
  onFinish,
}: UseScrollEngineProps): UseScrollEngineReturn {
  const [scrollOffset, setScrollOffset] = useState(0)
  const contentHeightRef = useRef(0)
  const rafIdRef = useRef<number | null>(null)
  const lastTimestampRef = useRef<number | null>(null)
  const scrollOffsetRef = useRef(0)
  const isPlayingRef = useRef(isPlaying)
  const scrollSpeedRef = useRef(scrollSpeed)
  const onFinishRef = useRef(onFinish)
  const finishedRef = useRef(false)

  // Keep refs in sync with props
  isPlayingRef.current = isPlaying
  scrollSpeedRef.current = scrollSpeed
  onFinishRef.current = onFinish

  const tick = useCallback((timestamp: number) => {
    if (!isPlayingRef.current) {
      lastTimestampRef.current = null
      return
    }

    const delta = lastTimestampRef.current !== null
      ? (timestamp - lastTimestampRef.current) / 1000
      : 0

    lastTimestampRef.current = timestamp

    const pixelsToMove = BASE_PIXELS_PER_SECOND * scrollSpeedRef.current * delta
    const newOffset = scrollOffsetRef.current + pixelsToMove

    scrollOffsetRef.current = newOffset
    setScrollOffset(newOffset)

    if (
      contentHeightRef.current > 0 &&
      newOffset >= contentHeightRef.current &&
      !finishedRef.current
    ) {
      finishedRef.current = true
      onFinishRef.current()
      return
    }

    rafIdRef.current = requestAnimationFrame(tick)
  }, [])

  useEffect(() => {
    if (isPlaying) {
      rafIdRef.current = requestAnimationFrame(tick)
    }
    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current)
        rafIdRef.current = null
      }
    }
  }, [tick, isPlaying])

  const reset = useCallback(() => {
    scrollOffsetRef.current = 0
    finishedRef.current = false
    setScrollOffset(0)
  }, [])

  const setContentHeight = useCallback((height: number) => {
    contentHeightRef.current = height
  }, [])

  return { scrollOffset, reset, setContentHeight }
}
