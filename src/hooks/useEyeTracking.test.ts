import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useEyeTracking } from './useEyeTracking'

// --- Mock window.webgazer ---
// WebGazer is loaded via script tag; we stub window.webgazer directly.

interface MockWebgazer {
  begin: ReturnType<typeof vi.fn>
  end: ReturnType<typeof vi.fn>
  pause: ReturnType<typeof vi.fn>
  resume: ReturnType<typeof vi.fn>
  setGazeListener: ReturnType<typeof vi.fn>
  clearGazeListener: ReturnType<typeof vi.fn>
  showPredictionPoints: ReturnType<typeof vi.fn>
  showVideoPreview: ReturnType<typeof vi.fn>
  showFaceOverlay: ReturnType<typeof vi.fn>
  showFaceFeedbackBox: ReturnType<typeof vi.fn>
  recordScreenPosition: ReturnType<typeof vi.fn>
  applyKalmanFilter?: ReturnType<typeof vi.fn>
  isReady: ReturnType<typeof vi.fn>
  _gazeCallback: ((data: { x: number; y: number } | null, elapsed: number) => void) | null
}

function createMockWebgazer(): MockWebgazer {
  const mock: MockWebgazer = {
    begin: vi.fn(),
    end: vi.fn(),
    pause: vi.fn(),
    resume: vi.fn(),
    setGazeListener: vi.fn(),
    clearGazeListener: vi.fn(),
    showPredictionPoints: vi.fn(),
    showVideoPreview: vi.fn(),
    showFaceOverlay: vi.fn(),
    showFaceFeedbackBox: vi.fn(),
    recordScreenPosition: vi.fn(),
    applyKalmanFilter: vi.fn(),
    isReady: vi.fn().mockReturnValue(true),
    _gazeCallback: null,
  }

  // begin() resolves immediately, returns the mock for chaining
  mock.begin.mockResolvedValue(mock)

  // setGazeListener captures the callback and returns mock for chaining
  mock.setGazeListener.mockImplementation((cb: MockWebgazer['_gazeCallback']) => {
    mock._gazeCallback = cb
    return mock
  })

  // All HUD hide methods return mock for chaining
  mock.showPredictionPoints.mockReturnValue(mock)
  mock.showVideoPreview.mockReturnValue(mock)
  mock.showFaceOverlay.mockReturnValue(mock)
  mock.showFaceFeedbackBox.mockReturnValue(mock)
  mock.clearGazeListener.mockReturnValue(mock)

  return mock
}

let mockWg: MockWebgazer

beforeEach(() => {
  mockWg = createMockWebgazer()
  vi.stubGlobal('webgazer', mockWg)
  // Stub getUserMedia as supported by default
  vi.stubGlobal('navigator', {
    mediaDevices: {
      getUserMedia: vi.fn().mockResolvedValue({} as MediaStream),
    },
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

// ---------------------------------------------------------------------------
// isSupported (AC6.5)
// ---------------------------------------------------------------------------

describe('useEyeTracking — isSupported', () => {
  it('reports isSupported=true when getUserMedia is available', () => {
    const { result } = renderHook(() => useEyeTracking({ enabled: false }))
    expect(result.current.isSupported).toBe(true)
  })

  it('reports isSupported=false when getUserMedia is absent (AC6.5)', () => {
    vi.stubGlobal('navigator', { mediaDevices: {} })
    const { result } = renderHook(() => useEyeTracking({ enabled: false }))
    expect(result.current.isSupported).toBe(false)
  })

  it('reports isSupported=false when mediaDevices is absent (AC6.5)', () => {
    vi.stubGlobal('navigator', {})
    const { result } = renderHook(() => useEyeTracking({ enabled: false }))
    expect(result.current.isSupported).toBe(false)
  })
})

// ---------------------------------------------------------------------------
// error state (AC6.5)
// ---------------------------------------------------------------------------

describe('useEyeTracking — error state (AC6.5)', () => {
  it('sets error when enabled=true but getUserMedia is absent', async () => {
    vi.stubGlobal('navigator', { mediaDevices: {} })
    const { result } = renderHook(() => useEyeTracking({ enabled: true }))
    await act(async () => { await Promise.resolve() })
    expect(result.current.error).toBeTruthy()
  })
})

// ---------------------------------------------------------------------------
// calibration flow (AC6.1)
// ---------------------------------------------------------------------------

describe('useEyeTracking — calibration (AC6.1)', () => {
  it('starts in needs-calibration state when enabled', async () => {
    const { result } = renderHook(() => useEyeTracking({ enabled: true }))
    await act(async () => { await Promise.resolve() })
    // Should be in calibrating phase until 9 points are recorded
    expect(result.current.isCalibrating).toBe(true)
  })

  it('tracks calibration progress as points are recorded', async () => {
    const { result } = renderHook(() => useEyeTracking({ enabled: true }))
    await act(async () => { await Promise.resolve() })

    expect(result.current.calibrationProgress).toBe(0)

    act(() => { result.current.recordCalibrationPoint(100, 100) })
    expect(result.current.calibrationProgress).toBe(1)

    act(() => { result.current.recordCalibrationPoint(200, 100) })
    expect(result.current.calibrationProgress).toBe(2)
  })

  it('calls webgazer.recordScreenPosition when a calibration point is recorded', async () => {
    const { result } = renderHook(() => useEyeTracking({ enabled: true }))
    await act(async () => { await Promise.resolve() })

    act(() => { result.current.recordCalibrationPoint(300, 400) })
    expect(mockWg.recordScreenPosition).toHaveBeenCalledWith(300, 400, 'click')
  })

  it('leaves calibration mode after 9 points are recorded (AC6.2)', async () => {
    const { result } = renderHook(() => useEyeTracking({ enabled: true }))
    await act(async () => { await Promise.resolve() })

    for (let i = 0; i < 9; i++) {
      act(() => { result.current.recordCalibrationPoint(i * 50, i * 50) })
    }

    expect(result.current.isCalibrating).toBe(false)
    expect(result.current.calibrationProgress).toBe(9)
  })
})

// ---------------------------------------------------------------------------
// gaze-to-scroll speed (AC6.2)
// ---------------------------------------------------------------------------

describe('useEyeTracking — gaze speed (AC6.2)', () => {
  async function calibrateHook(result: { current: ReturnType<typeof useEyeTracking> }) {
    await act(async () => { await Promise.resolve() })
    for (let i = 0; i < 9; i++) {
      act(() => { result.current.recordCalibrationPoint(i * 50, i * 50) })
    }
  }

  it('returns gazeSpeedMultiplier=0 while calibrating', async () => {
    const { result } = renderHook(() => useEyeTracking({ enabled: true }))
    await act(async () => { await Promise.resolve() })
    expect(result.current.gazeSpeedMultiplier).toBe(0)
  })

  it('returns gazeSpeedMultiplier > 1 when looking at the bottom of the screen', async () => {
    const { result } = renderHook(() => useEyeTracking({ enabled: true }))
    await calibrateHook(result)

    // Simulate gaze at 90% down the screen
    act(() => {
      mockWg._gazeCallback?.({ x: 500, y: window.innerHeight * 0.9 }, 0)
    })

    expect(result.current.gazeSpeedMultiplier).toBeGreaterThan(1)
  })

  it('returns gazeSpeedMultiplier=0 (or near 0) when looking at the top of the screen', async () => {
    const { result } = renderHook(() => useEyeTracking({ enabled: true }))
    await calibrateHook(result)

    // Simulate gaze at 5% down — near top
    act(() => {
      mockWg._gazeCallback?.({ x: 500, y: window.innerHeight * 0.05 }, 0)
    })

    expect(result.current.gazeSpeedMultiplier).toBeLessThanOrEqual(0.1)
  })
})

// ---------------------------------------------------------------------------
// gaze lost detection (AC6.3)
// ---------------------------------------------------------------------------

describe('useEyeTracking — gaze lost (AC6.3)', () => {
  async function calibrateHook(result: { current: ReturnType<typeof useEyeTracking> }) {
    await act(async () => { await Promise.resolve() })
    for (let i = 0; i < 9; i++) {
      act(() => { result.current.recordCalibrationPoint(i * 50, i * 50) })
    }
  }

  it('gazeLost is false initially after calibration', async () => {
    const { result } = renderHook(() => useEyeTracking({ enabled: true }))
    await calibrateHook(result)

    // Send a valid gaze point first
    act(() => {
      mockWg._gazeCallback?.({ x: 500, y: 300 }, 0)
    })

    expect(result.current.gazeLost).toBe(false)
  })

  it('gazeLost becomes true when gaze listener receives null (AC6.3)', async () => {
    vi.useFakeTimers()

    const { result } = renderHook(() => useEyeTracking({ enabled: true }))
    await act(async () => { await Promise.resolve() })
    for (let i = 0; i < 9; i++) {
      act(() => { result.current.recordCalibrationPoint(i * 50, i * 50) })
    }

    // First send valid data
    act(() => { mockWg._gazeCallback?.({ x: 500, y: 300 }, 0) })
    expect(result.current.gazeLost).toBe(false)

    // Now null prediction — after 1 second timeout, gazeLost should be true
    act(() => { mockWg._gazeCallback?.(null, 0) })
    act(() => { vi.advanceTimersByTime(1100) })

    expect(result.current.gazeLost).toBe(true)

    vi.useRealTimers()
  })

  it('gazeLost clears when gaze returns after being lost (AC6.3)', async () => {
    vi.useFakeTimers()

    const { result } = renderHook(() => useEyeTracking({ enabled: true }))
    await act(async () => { await Promise.resolve() })
    for (let i = 0; i < 9; i++) {
      act(() => { result.current.recordCalibrationPoint(i * 50, i * 50) })
    }

    act(() => { mockWg._gazeCallback?.(null, 0) })
    act(() => { vi.advanceTimersByTime(1100) })
    expect(result.current.gazeLost).toBe(true)

    // Gaze returns
    act(() => { mockWg._gazeCallback?.({ x: 500, y: 400 }, 0) })
    expect(result.current.gazeLost).toBe(false)

    vi.useRealTimers()
  })
})

// ---------------------------------------------------------------------------
// cleanup / disable (AC6.4)
// ---------------------------------------------------------------------------

describe('useEyeTracking — cleanup (AC6.4)', () => {
  it('calls webgazer.end() when enabled switches to false', async () => {
    const { rerender } = renderHook(
      ({ enabled }: { enabled: boolean }) => useEyeTracking({ enabled }),
      { initialProps: { enabled: true } }
    )
    await act(async () => { await Promise.resolve() })

    act(() => { rerender({ enabled: false }) })
    await act(async () => { await Promise.resolve() })

    expect(mockWg.end).toHaveBeenCalled()
  })

  it('resets gazeLost, gazeSpeedMultiplier, calibration when disabled', async () => {
    const { result, rerender } = renderHook(
      ({ enabled }: { enabled: boolean }) => useEyeTracking({ enabled }),
      { initialProps: { enabled: true } }
    )
    await act(async () => { await Promise.resolve() })
    for (let i = 0; i < 9; i++) {
      act(() => { result.current.recordCalibrationPoint(i * 50, i * 50) })
    }
    expect(result.current.isCalibrating).toBe(false)

    act(() => { rerender({ enabled: false }) })
    await act(async () => { await Promise.resolve() })

    expect(result.current.isCalibrating).toBe(false)
    expect(result.current.calibrationProgress).toBe(0)
    expect(result.current.gazeSpeedMultiplier).toBe(0)
    expect(result.current.gazeLost).toBe(false)
  })
})
