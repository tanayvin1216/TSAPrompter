import { renderHook, act } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { useKeyboardControls } from './useKeyboardControls'

describe('useKeyboardControls', () => {
  const defaultProps = {
    isActive: true,
    onSpeedUp: vi.fn(),
    onSpeedDown: vi.fn(),
    onFontIncrease: vi.fn(),
    onFontDecrease: vi.fn(),
    onPause: vi.fn(),
    onResume: vi.fn(),
    onRestart: vi.fn(),
    isPlaying: true,
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  it('calls onSpeedUp when ArrowUp is pressed and isActive', () => {
    renderHook(() => useKeyboardControls(defaultProps))
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }))
    })
    expect(defaultProps.onSpeedUp).toHaveBeenCalledTimes(1)
  })

  it('calls onSpeedDown when ArrowDown is pressed and isActive', () => {
    renderHook(() => useKeyboardControls(defaultProps))
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }))
    })
    expect(defaultProps.onSpeedDown).toHaveBeenCalledTimes(1)
  })

  it('calls onFontDecrease when [ is pressed and isActive', () => {
    renderHook(() => useKeyboardControls(defaultProps))
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: '[' }))
    })
    expect(defaultProps.onFontDecrease).toHaveBeenCalledTimes(1)
  })

  it('calls onFontIncrease when ] is pressed and isActive', () => {
    renderHook(() => useKeyboardControls(defaultProps))
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: ']' }))
    })
    expect(defaultProps.onFontIncrease).toHaveBeenCalledTimes(1)
  })

  it('does NOT fire speed controls when isActive is false', () => {
    renderHook(() => useKeyboardControls({ ...defaultProps, isActive: false }))
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }))
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }))
    })
    expect(defaultProps.onSpeedUp).not.toHaveBeenCalled()
    expect(defaultProps.onSpeedDown).not.toHaveBeenCalled()
  })

  it('does NOT fire font controls when isActive is false', () => {
    renderHook(() => useKeyboardControls({ ...defaultProps, isActive: false }))
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: '[' }))
      document.dispatchEvent(new KeyboardEvent('keydown', { key: ']' }))
    })
    expect(defaultProps.onFontDecrease).not.toHaveBeenCalled()
    expect(defaultProps.onFontIncrease).not.toHaveBeenCalled()
  })

  it('calls onPause when Space is pressed and isPlaying is true', () => {
    renderHook(() => useKeyboardControls(defaultProps))
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space' }))
    })
    expect(defaultProps.onPause).toHaveBeenCalledTimes(1)
  })

  it('calls onResume when Space is pressed and isPlaying is false', () => {
    renderHook(() => useKeyboardControls({ ...defaultProps, isPlaying: false }))
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space' }))
    })
    expect(defaultProps.onResume).toHaveBeenCalledTimes(1)
  })

  it('calls onRestart when R is pressed and isActive', () => {
    renderHook(() => useKeyboardControls(defaultProps))
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'r' }))
    })
    expect(defaultProps.onRestart).toHaveBeenCalledTimes(1)
  })
})
