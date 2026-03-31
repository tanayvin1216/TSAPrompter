import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useSpeechPacedScroll } from './useSpeechPacedScroll'

// --- Mock Web Audio API ---
// jsdom does not provide AudioContext / AnalyserNode. We provide a minimal mock.

interface MockAnalyser {
  fftSize: number
  frequencyBinCount: number
  smoothingTimeConstant: number
  getByteFrequencyData: ReturnType<typeof vi.fn>
  _simulatedData: Uint8Array
}

interface MockAudioContext {
  state: string
  createAnalyser: () => MockAnalyser
  createMediaStreamSource: () => { connect: ReturnType<typeof vi.fn> }
  close: ReturnType<typeof vi.fn>
}

function createMockAnalyser(): MockAnalyser {
  const analyser: MockAnalyser = {
    fftSize: 256,
    frequencyBinCount: 128,
    smoothingTimeConstant: 0.8,
    _simulatedData: new Uint8Array(128).fill(0),
    getByteFrequencyData: vi.fn(),
  }
  analyser.getByteFrequencyData.mockImplementation((dataArray: Uint8Array) => {
    dataArray.set(analyser._simulatedData)
  })
  return analyser
}

let mockAudioContext: MockAudioContext | null = null
let mockAnalyser: MockAnalyser | null = null
let mockStream: MediaStream | null = null

// Track RAF callbacks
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

  // Create mock stream
  mockStream = {} as MediaStream

  // Create mock analyser
  mockAnalyser = createMockAnalyser()
  const capturedAnalyser = mockAnalyser

  // Create mock AudioContext
  mockAudioContext = {
    state: 'running',
    createAnalyser: vi.fn(() => capturedAnalyser),
    createMediaStreamSource: vi.fn(() => ({ connect: vi.fn() })),
    close: vi.fn(),
  }

  // Stub AudioContext as a class constructor
  class MockAudioContextClass {
    state = 'running'
    createAnalyser = vi.fn(() => capturedAnalyser)
    createMediaStreamSource = vi.fn(() => ({ connect: vi.fn() }))
    close = vi.fn()

    constructor() {
      mockAudioContext = this as unknown as MockAudioContext
    }
  }
  vi.stubGlobal('AudioContext', MockAudioContextClass)
  vi.stubGlobal('webkitAudioContext', undefined)

  // Stub getUserMedia
  vi.stubGlobal('navigator', {
    mediaDevices: {
      getUserMedia: vi.fn().mockResolvedValue(mockStream),
    },
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function flushRaf(timestamp = 1000) {
  const callbacks = [...rafQueue]
  rafQueue.length = 0
  callbacks.forEach(cb => cb(timestamp))
}

describe('useSpeechPacedScroll — isSupported', () => {
  it('reports isSupported=true when AudioContext exists', () => {
    const { result } = renderHook(() => useSpeechPacedScroll({ enabled: false }))
    expect(result.current.isSupported).toBe(true)
  })

  it('reports isSupported=false when AudioContext is absent (AC9.4)', () => {
    vi.stubGlobal('AudioContext', undefined)
    vi.stubGlobal('webkitAudioContext', undefined)
    const { result } = renderHook(() => useSpeechPacedScroll({ enabled: false }))
    expect(result.current.isSupported).toBe(false)
  })
})

describe('useSpeechPacedScroll — initial state', () => {
  it('starts with isActive=false when enabled=false', () => {
    const { result } = renderHook(() => useSpeechPacedScroll({ enabled: false }))
    expect(result.current.isActive).toBe(false)
  })

  it('starts with volumeLevel=0', () => {
    const { result } = renderHook(() => useSpeechPacedScroll({ enabled: false }))
    expect(result.current.volumeLevel).toBe(0)
  })

  it('starts with speedMultiplier=0', () => {
    const { result } = renderHook(() => useSpeechPacedScroll({ enabled: false }))
    expect(result.current.speedMultiplier).toBe(0)
  })
})

describe('useSpeechPacedScroll — activation (AC9.1)', () => {
  it('becomes active after enabling and getUserMedia resolves', async () => {
    const { result } = renderHook(() => useSpeechPacedScroll({ enabled: true }))
    // Wait for the async getUserMedia to resolve
    await act(async () => {
      await Promise.resolve()
    })
    expect(result.current.isActive).toBe(true)
  })

  it('calls getUserMedia when enabled=true', async () => {
    renderHook(() => useSpeechPacedScroll({ enabled: true }))
    await act(async () => { await Promise.resolve() })
    expect(navigator.mediaDevices.getUserMedia).toHaveBeenCalledWith({ audio: true })
  })
})

describe('useSpeechPacedScroll — volume level', () => {
  it('reports non-zero volumeLevel when analyser data has signal (AC9.1)', async () => {
    const { result } = renderHook(() => useSpeechPacedScroll({ enabled: true }))
    await act(async () => { await Promise.resolve() })

    // Simulate loud audio signal in the analyser
    if (mockAnalyser) {
      mockAnalyser._simulatedData = new Uint8Array(128).fill(200)
    }

    act(() => { flushRaf(1000) })
    act(() => { flushRaf(1016) })

    expect(result.current.volumeLevel).toBeGreaterThan(0)
  })

  it('volumeLevel is 0 when silence (AC9.2)', async () => {
    const { result } = renderHook(() => useSpeechPacedScroll({ enabled: true }))
    await act(async () => { await Promise.resolve() })

    // Silence — all zeros
    if (mockAnalyser) {
      mockAnalyser._simulatedData = new Uint8Array(128).fill(0)
    }

    act(() => { flushRaf(1000) })
    act(() => { flushRaf(1016) })

    expect(result.current.volumeLevel).toBe(0)
  })
})

describe('useSpeechPacedScroll — speedMultiplier', () => {
  it('speedMultiplier is > 0 when volume is present (AC9.1)', async () => {
    const { result } = renderHook(() => useSpeechPacedScroll({ enabled: true }))
    await act(async () => { await Promise.resolve() })

    if (mockAnalyser) {
      mockAnalyser._simulatedData = new Uint8Array(128).fill(200)
    }

    act(() => { flushRaf(1000) })
    act(() => { flushRaf(1016) })

    expect(result.current.speedMultiplier).toBeGreaterThan(0)
  })

  it('speedMultiplier is 0 when no volume (silence)', async () => {
    const { result } = renderHook(() => useSpeechPacedScroll({ enabled: true }))
    await act(async () => { await Promise.resolve() })

    if (mockAnalyser) {
      mockAnalyser._simulatedData = new Uint8Array(128).fill(0)
    }

    act(() => { flushRaf(1000) })
    act(() => { flushRaf(1016) })

    expect(result.current.speedMultiplier).toBe(0)
  })
})

describe('useSpeechPacedScroll — cleanup (AC9.4)', () => {
  it('closes AudioContext when disabled', async () => {
    const { rerender } = renderHook(
      ({ enabled }: { enabled: boolean }) => useSpeechPacedScroll({ enabled }),
      { initialProps: { enabled: true } }
    )
    await act(async () => { await Promise.resolve() })

    const ctx = mockAudioContext
    act(() => { rerender({ enabled: false }) })
    await act(async () => { await Promise.resolve() })

    expect(ctx?.close).toHaveBeenCalled()
  })
})
