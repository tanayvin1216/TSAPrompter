import { useReducer, useEffect, useRef, useCallback } from 'react'

// WebGazer is loaded via <script> tag — available as window.webgazer
// We only reference it through the global to avoid npm import TF.js conflicts.

export interface UseEyeTrackingProps {
  enabled: boolean
}

export interface UseEyeTrackingReturn {
  isSupported: boolean
  isCalibrating: boolean
  calibrationProgress: number
  gazeSpeedMultiplier: number
  gazeLost: boolean
  error: string | null
  recordCalibrationPoint: (x: number, y: number) => void
}

const TOTAL_CALIBRATION_POINTS = 9
// How long (ms) without a valid gaze before we declare "gaze lost"
const GAZE_LOST_TIMEOUT_MS = 1000

interface EyeTrackingState {
  isCalibrating: boolean
  calibrationProgress: number
  gazeSpeedMultiplier: number
  gazeLost: boolean
  error: string | null
}

type EyeTrackingAction =
  | { type: 'START_CALIBRATION' }
  | { type: 'RECORD_POINT' }
  | { type: 'FINISH_CALIBRATION' }
  | { type: 'GAZE_DATA'; multiplier: number }
  | { type: 'GAZE_LOST' }
  | { type: 'RESET' }
  | { type: 'SET_ERROR'; message: string }

const INITIAL_STATE: EyeTrackingState = {
  isCalibrating: false,
  calibrationProgress: 0,
  gazeSpeedMultiplier: 0,
  gazeLost: false,
  error: null,
}

function eyeTrackingReducer(state: EyeTrackingState, action: EyeTrackingAction): EyeTrackingState {
  switch (action.type) {
    case 'START_CALIBRATION':
      return { ...INITIAL_STATE, isCalibrating: true }
    case 'RECORD_POINT': {
      const next = state.calibrationProgress + 1
      return {
        ...state,
        calibrationProgress: next,
        isCalibrating: next < TOTAL_CALIBRATION_POINTS,
      }
    }
    case 'FINISH_CALIBRATION':
      return { ...state, isCalibrating: false }
    case 'GAZE_DATA':
      return { ...state, gazeLost: false, gazeSpeedMultiplier: action.multiplier }
    case 'GAZE_LOST':
      return { ...state, gazeLost: true, gazeSpeedMultiplier: 0 }
    case 'RESET':
      return INITIAL_STATE
    case 'SET_ERROR':
      return { ...INITIAL_STATE, error: action.message }
  }
}

// Maps vertical gaze position to a speed multiplier.
// top 20% of screen = 0x (pause), bottom 20% = 2x, linearly in between.
function gazeYToSpeedMultiplier(gazeY: number): number {
  const screenHeight = window.innerHeight
  const normalised = gazeY / screenHeight   // 0 = top, 1 = bottom
  const TOP_DEAD = 0.2
  const BOTTOM_MAX = 0.8
  if (normalised <= TOP_DEAD) return 0
  if (normalised >= BOTTOM_MAX) return 2
  return ((normalised - TOP_DEAD) / (BOTTOM_MAX - TOP_DEAD)) * 2
}

function isGetUserMediaSupported(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    navigator.mediaDevices != null &&
    typeof navigator.mediaDevices.getUserMedia === 'function'
  )
}

function getWebgazer(): typeof window.webgazer | null {
  if (typeof window !== 'undefined' && window.webgazer != null) {
    return window.webgazer
  }
  return null
}

export function useEyeTracking({ enabled }: UseEyeTrackingProps): UseEyeTrackingReturn {
  const [eyeState, dispatch] = useReducer(eyeTrackingReducer, INITIAL_STATE)

  const gazeLostTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const isStartedRef = useRef(false)

  const isSupported = isGetUserMediaSupported()

  const clearGazeLostTimer = useCallback(() => {
    if (gazeLostTimerRef.current !== null) {
      clearTimeout(gazeLostTimerRef.current)
      gazeLostTimerRef.current = null
    }
  }, [])

  const handleGazeData = useCallback(
    (data: { x: number; y: number } | null) => {
      if (data == null) {
        // Start gaze-lost countdown if not already started
        if (gazeLostTimerRef.current === null) {
          gazeLostTimerRef.current = setTimeout(() => {
            dispatch({ type: 'GAZE_LOST' })
          }, GAZE_LOST_TIMEOUT_MS)
        }
        return
      }

      // Valid gaze data — cancel any pending gaze-lost timer
      clearGazeLostTimer()
      dispatch({ type: 'GAZE_DATA', multiplier: gazeYToSpeedMultiplier(data.y) })
    },
    [clearGazeLostTimer]
  )

  const recordCalibrationPoint = useCallback((x: number, y: number) => {
    const wg = getWebgazer()
    if (wg != null) {
      wg.recordScreenPosition(x, y, 'click')
    }
    dispatch({ type: 'RECORD_POINT' })
  }, [])

  // Start / stop WebGazer when enabled changes
  useEffect(() => {
    if (!enabled) {
      if (isStartedRef.current) {
        const wg = getWebgazer()
        if (wg != null) {
          wg.end()
        }
        isStartedRef.current = false
      }
      clearGazeLostTimer()
      dispatch({ type: 'RESET' })
      return
    }

    if (!isSupported) {
      dispatch({
        type: 'SET_ERROR',
        message: 'Camera access is required for eye tracking. Please use a browser that supports getUserMedia.',
      })
      return
    }

    const wg = getWebgazer()
    if (wg == null) {
      dispatch({
        type: 'SET_ERROR',
        message: 'WebGazer could not be loaded. Eye tracking is unavailable.',
      })
      return
    }

    dispatch({ type: 'START_CALIBRATION' })

    wg
      .showPredictionPoints(false)
      .showVideoPreview(false)
      .showFaceOverlay(false)
      .showFaceFeedbackBox(false)
      .setGazeListener(handleGazeData)
      .begin()
      .then(() => {
        isStartedRef.current = true
      })
      .catch((err: unknown) => {
        const message = err instanceof Error ? err.message : String(err)
        dispatch({ type: 'SET_ERROR', message: `Eye tracking failed to start: ${message}` })
      })
  }, [enabled, isSupported, handleGazeData, clearGazeLostTimer])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearGazeLostTimer()
      if (isStartedRef.current) {
        const wg = getWebgazer()
        if (wg != null) {
          wg.end()
        }
      }
    }
  }, [clearGazeLostTimer])

  return {
    isSupported,
    isCalibrating: eyeState.isCalibrating,
    calibrationProgress: eyeState.calibrationProgress,
    gazeSpeedMultiplier: eyeState.gazeSpeedMultiplier,
    gazeLost: eyeState.gazeLost,
    error: eyeState.error,
    recordCalibrationPoint,
  }
}
