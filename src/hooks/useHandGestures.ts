import { useState, useEffect, useRef, useCallback } from 'react'
import { GestureRecognizer, FilesetResolver } from '@mediapipe/tasks-vision'
import {
  classifyGesture,
  createPositionHistory,
  type GestureType,
  type PositionHistory,
  type GestureRecognizerResult,
} from '../utils/gestureClassifier'

export interface HandGestureCallbacks {
  onPause: () => void
  onResume: () => void
  onSpeedUp: () => void    // swipeRight increases speed
  onSpeedDown: () => void  // swipeLeft decreases speed
}

interface UseHandGesturesOptions {
  enabled: boolean
  callbacks: HandGestureCallbacks
}

interface UseHandGesturesReturn {
  isActive: boolean
  isSupported: boolean
  currentGesture: GestureType
  error: string | null
}

const MEDIAPIPE_BASE_PATH = '/mediapipe/'

function isCameraSupported(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    navigator.mediaDevices !== undefined &&
    typeof navigator.mediaDevices.getUserMedia === 'function'
  )
}

function dispatchGestureCallback(gesture: GestureType, callbacks: HandGestureCallbacks): void {
  switch (gesture) {
    case 'wave':
      callbacks.onPause()
      break
    case 'thumbsUp':
      callbacks.onResume()
      break
    case 'swipeRight':
      callbacks.onSpeedUp()
      break
    case 'swipeLeft':
      callbacks.onSpeedDown()
      break
    default:
      break
  }
}

export function useHandGestures({
  enabled,
  callbacks,
}: UseHandGesturesOptions): UseHandGesturesReturn {
  const [isActive, setIsActive] = useState(false)
  const [currentGesture, setCurrentGesture] = useState<GestureType>(null)
  const [error, setError] = useState<string | null>(null)

  const isSupported = isCameraSupported()

  // Refs hold mutable resources — no re-render needed for them
  const recognizerRef = useRef<GestureRecognizer | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const rafIdRef = useRef<number | null>(null)
  const positionHistoryRef = useRef<PositionHistory>(createPositionHistory())
  // Keep callbacks in a ref so RAF closure always sees latest version
  const callbacksRef = useRef(callbacks)
  callbacksRef.current = callbacks

  const stopCamera = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current)
      rafIdRef.current = null
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
      videoRef.current = null
    }
  }, [])

  const stopRecognizer = useCallback(() => {
    if (recognizerRef.current) {
      recognizerRef.current.close()
      recognizerRef.current = null
    }
  }, [])

  const cleanup = useCallback(() => {
    stopCamera()
    stopRecognizer()
    positionHistoryRef.current = createPositionHistory()
    setIsActive(false)
    setCurrentGesture(null)
  }, [stopCamera, stopRecognizer])

  useEffect(() => {
    if (!enabled || !isSupported) {
      if (!enabled) cleanup()
      return
    }

    let cancelled = false

    async function initialize() {
      try {
        // Load MediaPipe WASM
        const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_BASE_PATH)
        if (cancelled) return

        const recognizer = await GestureRecognizer.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: '/mediapipe/gesture_recognizer.task',
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numHands: 1,
        })
        if (cancelled) {
          recognizer.close()
          return
        }

        recognizerRef.current = recognizer

        // Open camera stream
        const stream = await navigator.mediaDevices.getUserMedia({ video: true })
        if (cancelled) {
          stream.getTracks().forEach(t => t.stop())
          return
        }
        streamRef.current = stream

        // Create hidden video element
        const video = document.createElement('video')
        video.srcObject = stream
        video.playsInline = true
        video.muted = true
        videoRef.current = video
        await video.play()
        if (cancelled) {
          stopCamera()
          return
        }

        setIsActive(true)
        setError(null)

        // RAF detection loop
        function detectFrame(timestamp: number) {
          if (cancelled || !recognizerRef.current || !videoRef.current) return

          const video = videoRef.current
          try {
            const mpResult = recognizerRef.current.recognizeForVideo(
              video,
              timestamp,
            ) as unknown as GestureRecognizerResult

            const classified = classifyGesture(
              mpResult,
              positionHistoryRef.current,
              timestamp,
            )

            if (classified !== null) {
              setCurrentGesture(classified)
              dispatchGestureCallback(classified, callbacksRef.current)
            }
          } catch {
            // Ignore per-frame errors — camera may not be ready yet
          }

          rafIdRef.current = requestAnimationFrame(detectFrame)
        }

        rafIdRef.current = requestAnimationFrame(detectFrame)
      } catch (err) {
        if (!cancelled) {
          const message = err instanceof Error ? err.message : 'Camera or MediaPipe initialization failed'
          setError(message)
          setIsActive(false)
        }
      }
    }

    initialize()

    return () => {
      cancelled = true
      cleanup()
    }
  }, [enabled, isSupported, cleanup])

  return { isActive, isSupported, currentGesture, error }
}
