import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useScrollEngine } from './useScrollEngine'

// requestAnimationFrame queue — handles multiple hooks registering callbacks
const rafQueue: FrameRequestCallback[] = []
let rafId = 0

beforeEach(() => {
  rafQueue.length = 0
  rafId = 0
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
    rafQueue.push(cb)
    rafId++
    return rafId
  })
  vi.stubGlobal('cancelAnimationFrame', vi.fn())
  vi.stubGlobal('performance', { now: () => Date.now() })
})

afterEach(() => {
  rafQueue.length = 0
  vi.unstubAllGlobals()
})

// Flush all pending RAF callbacks with a given timestamp
function flushRaf(timestamp = Date.now()) {
  const callbacks = [...rafQueue]
  rafQueue.length = 0
  callbacks.forEach(cb => cb(timestamp))
}

describe('useScrollEngine — initial state', () => {
  it('starts at scrollOffset 0', () => {
    const { result } = renderHook(() =>
      useScrollEngine({ isPlaying: false, scrollSpeed: 1.0, onFinish: vi.fn() })
    )
    expect(result.current.scrollOffset).toBe(0)
  })
})

describe('useScrollEngine — scrolling (AC3.1)', () => {
  it('advances scrollOffset when isPlaying is true after two frames', () => {
    const { result } = renderHook(() =>
      useScrollEngine({ isPlaying: true, scrollSpeed: 1.0, onFinish: vi.fn() })
    )
    const t0 = 1000
    // First frame: sets lastTimestamp, delta=0
    act(() => { flushRaf(t0) })
    // Second frame: delta = 16ms, should advance
    act(() => { flushRaf(t0 + 16) })
    expect(result.current.scrollOffset).toBeGreaterThan(0)
  })

  it('does not advance scrollOffset when isPlaying is false', () => {
    const { result } = renderHook(() =>
      useScrollEngine({ isPlaying: false, scrollSpeed: 1.0, onFinish: vi.fn() })
    )
    const t0 = 1000
    act(() => { flushRaf(t0) })
    act(() => { flushRaf(t0 + 16) })
    expect(result.current.scrollOffset).toBe(0)
  })

  it('advances faster at higher scrollSpeed', () => {
    const onFinish = vi.fn()
    const { result: slowResult } = renderHook(() =>
      useScrollEngine({ isPlaying: true, scrollSpeed: 1.0, onFinish })
    )
    const { result: fastResult } = renderHook(() =>
      useScrollEngine({ isPlaying: true, scrollSpeed: 2.0, onFinish })
    )
    const t0 = 1000
    // Frame 1: set lastTimestamp for both
    act(() => { flushRaf(t0) })
    // Frame 2: both advance
    act(() => { flushRaf(t0 + 16) })
    expect(fastResult.current.scrollOffset).toBeGreaterThan(slowResult.current.scrollOffset)
  })
})

describe('useScrollEngine — reset', () => {
  it('resets scrollOffset to 0', () => {
    const { result } = renderHook(() =>
      useScrollEngine({ isPlaying: true, scrollSpeed: 1.0, onFinish: vi.fn() })
    )
    const t0 = 1000
    act(() => { flushRaf(t0) })
    act(() => { flushRaf(t0 + 100) })
    act(() => { result.current.reset() })
    expect(result.current.scrollOffset).toBe(0)
  })
})

describe('useScrollEngine — onFinish (AC3.3)', () => {
  it('calls onFinish when scrollOffset reaches contentHeight', () => {
    const onFinish = vi.fn()
    const { result } = renderHook(() =>
      useScrollEngine({ isPlaying: true, scrollSpeed: 1.0, onFinish })
    )
    // Set a very small contentHeight so we reach it quickly
    act(() => { result.current.setContentHeight(1) })
    const t0 = 1000
    // Run enough frames to pass contentHeight of 1px
    act(() => {
      flushRaf(t0)          // sets lastTimestamp
      flushRaf(t0 + 100)   // advances ~6px at 1.0x (60px/s * 0.1s)
    })
    expect(onFinish).toHaveBeenCalled()
  })
})
