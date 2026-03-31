import { useState, useCallback, useRef, useEffect } from 'react'

interface PanelDimensions {
  width: number
  height: number
}

interface UsePanelResizeReturn {
  dimensions: PanelDimensions
  handleResizeStart: (e: React.MouseEvent) => void
}

const MIN_WIDTH = 320
const MIN_HEIGHT = 300

export function usePanelResize(initialWidth: number, initialHeight: number): UsePanelResizeReturn {
  const [dimensions, setDimensions] = useState<PanelDimensions>({
    width: initialWidth,
    height: initialHeight,
  })

  const startPos = useRef<{ x: number; y: number; width: number; height: number } | null>(null)

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!startPos.current) return
    const deltaX = e.clientX - startPos.current.x
    const deltaY = e.clientY - startPos.current.y
    setDimensions({
      width: Math.max(MIN_WIDTH, startPos.current.width + deltaX),
      height: Math.max(MIN_HEIGHT, startPos.current.height + deltaY),
    })
  }, [])

  const handleMouseUp = useCallback(() => {
    startPos.current = null
    document.removeEventListener('mousemove', handleMouseMove)
    document.removeEventListener('mouseup', handleMouseUp)
  }, [handleMouseMove])

  const handleResizeStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    startPos.current = {
      x: e.clientX,
      y: e.clientY,
      width: dimensions.width,
      height: dimensions.height,
    }
    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
  }, [dimensions, handleMouseMove, handleMouseUp])

  useEffect(() => {
    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [handleMouseMove, handleMouseUp])

  return { dimensions, handleResizeStart }
}
