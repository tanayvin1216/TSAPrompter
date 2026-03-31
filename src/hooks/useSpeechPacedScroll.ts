import { useEffect, useRef, useState } from 'react'

interface UseSpeechPacedScrollProps {
  enabled: boolean
}

interface UseSpeechPacedScrollReturn {
  isActive: boolean
  volumeLevel: number       // 0 to 1 normalised RMS volume
  speedMultiplier: number   // 0 = paused, 1 = full speed when speaking at max
  isSupported: boolean
  error: string | null
}

// Exponential moving average smoothing factor (0=no smooth, 1=full smooth)
const SMOOTHING_ALPHA = 0.15

function getAudioContextClass(): typeof AudioContext | null {
  const win = window as unknown as Record<string, unknown>
  if (win['AudioContext']) return win['AudioContext'] as typeof AudioContext
  if (win['webkitAudioContext']) return win['webkitAudioContext'] as typeof AudioContext
  return null
}

function computeRmsFromFrequency(data: Uint8Array): number {
  if (data.length === 0) return 0
  let sum = 0
  for (let i = 0; i < data.length; i++) {
    const normalised = data[i] / 255
    sum += normalised * normalised
  }
  return Math.sqrt(sum / data.length)
}

export function useSpeechPacedScroll({
  enabled,
}: UseSpeechPacedScrollProps): UseSpeechPacedScrollReturn {
  const AudioContextClass = getAudioContextClass()
  const isSupported = AudioContextClass !== null

  const [isActive, setIsActive] = useState(false)
  const [volumeLevel, setVolumeLevel] = useState(0)
  const [speedMultiplier, setSpeedMultiplier] = useState(0)
  const [error, setError] = useState<string | null>(null)

  // Refs used inside the RAF loop — avoids stale closures
  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const rafIdRef = useRef<number | null>(null)
  const smoothedVolumeRef = useRef(0)
  const isActiveRef = useRef(false)

  useEffect(() => {
    if (!enabled || !isSupported || AudioContextClass === null) {
      // Cleanup
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current)
        rafIdRef.current = null
      }
      if (audioContextRef.current) {
        audioContextRef.current.close()
        audioContextRef.current = null
      }
      if (streamRef.current) {
        streamRef.current.getTracks?.().forEach(t => t.stop())
        streamRef.current = null
      }
      analyserRef.current = null
      isActiveRef.current = false
      setIsActive(false)
      setVolumeLevel(0)
      setSpeedMultiplier(0)
      return
    }

    let cancelled = false

    async function startAudio() {
      if (!AudioContextClass) return
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        if (cancelled) {
          stream.getTracks?.().forEach(t => t.stop())
          return
        }

        const audioContext = new AudioContextClass()
        const analyser = audioContext.createAnalyser()
        analyser.fftSize = 256
        analyser.smoothingTimeConstant = 0.3

        const source = audioContext.createMediaStreamSource(stream)
        source.connect(analyser)

        audioContextRef.current = audioContext
        analyserRef.current = analyser
        streamRef.current = stream
        isActiveRef.current = true
        setIsActive(true)

        const dataArray = new Uint8Array(analyser.frequencyBinCount)

        function tick() {
          if (!analyserRef.current || !isActiveRef.current) return

          analyserRef.current.getByteFrequencyData(dataArray)
          const rms = computeRmsFromFrequency(dataArray)

          // Exponential moving average
          smoothedVolumeRef.current =
            SMOOTHING_ALPHA * rms + (1 - SMOOTHING_ALPHA) * smoothedVolumeRef.current

          const vol = Math.min(1, smoothedVolumeRef.current * 4) // amplify: 0.25 RMS -> 1.0
          setVolumeLevel(vol)
          setSpeedMultiplier(vol)

          rafIdRef.current = requestAnimationFrame(tick)
        }

        rafIdRef.current = requestAnimationFrame(tick)
      } catch (err) {
        const message = err instanceof DOMException && err.name === 'NotAllowedError'
          ? 'Microphone permission denied'
          : 'Failed to access microphone'
        setError(message)
        setIsActive(false)
      }
    }

    startAudio()

    return () => {
      cancelled = true
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current)
        rafIdRef.current = null
      }
      if (audioContextRef.current) {
        audioContextRef.current.close()
        audioContextRef.current = null
      }
      if (streamRef.current) {
        streamRef.current.getTracks?.().forEach(t => t.stop())
        streamRef.current = null
      }
      analyserRef.current = null
      isActiveRef.current = false
      setIsActive(false)
      setVolumeLevel(0)
      setSpeedMultiplier(0)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, isSupported])

  return { isActive, volumeLevel, speedMultiplier, isSupported, error }
}
