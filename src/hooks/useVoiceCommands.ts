import { useEffect, useRef, useState } from 'react'

export type VoiceCommand = 'pause' | 'resume' | 'faster' | 'slower' | 'restart'

export interface VoiceCommandCallbacks {
  onPause: () => void
  onResume: () => void
  onSpeedUp: () => void
  onSpeedDown: () => void
  onRestart: () => void
}

interface UseVoiceCommandsProps {
  enabled: boolean
  callbacks: VoiceCommandCallbacks
}

interface UseVoiceCommandsReturn {
  isListening: boolean
  lastCommand: VoiceCommand | null
  isSupported: boolean
  error: string | null
}

// Minimal local typings for Web Speech API — not present in default TypeScript DOM lib
interface SpeechRecognitionResultItem {
  transcript: string
}

interface SpeechRecognitionResultEvent {
  results: SpeechRecognitionResultItem[][]
  resultIndex: number
}

interface SpeechRecognitionErrorEv {
  error: string
}

interface SpeechRecognitionInstance {
  continuous: boolean
  interimResults: boolean
  lang: string
  start(): void
  stop(): void
  addEventListener(event: string, handler: (event: unknown) => void): void
  removeEventListener(event: string, handler: (event: unknown) => void): void
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance

// Command map: transcript substring -> command key
const COMMAND_MAP: Array<{ keyword: string; command: VoiceCommand }> = [
  { keyword: 'pause', command: 'pause' },
  { keyword: 'resume', command: 'resume' },
  { keyword: 'continue', command: 'resume' },
  { keyword: 'faster', command: 'faster' },
  { keyword: 'slower', command: 'slower' },
  { keyword: 'restart', command: 'restart' },
]

function getSpeechRecognitionClass(): SpeechRecognitionConstructor | null {
  const win = window as unknown as Record<string, unknown>
  if (win['SpeechRecognition']) return win['SpeechRecognition'] as SpeechRecognitionConstructor
  if (win['webkitSpeechRecognition']) return win['webkitSpeechRecognition'] as SpeechRecognitionConstructor
  return null
}

function matchCommand(transcript: string): VoiceCommand | null {
  const lower = transcript.toLowerCase()
  for (const { keyword, command } of COMMAND_MAP) {
    if (lower.includes(keyword)) return command
  }
  return null
}

export function useVoiceCommands({
  enabled,
  callbacks,
}: UseVoiceCommandsProps): UseVoiceCommandsReturn {
  const RecognitionClass = getSpeechRecognitionClass()
  const isSupported = RecognitionClass !== null

  const [isListening, setIsListening] = useState(false)
  const [lastCommand, setLastCommand] = useState<VoiceCommand | null>(null)
  const [error, setError] = useState<string | null>(null)

  const callbacksRef = useRef(callbacks)
  callbacksRef.current = callbacks

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null)

  useEffect(() => {
    if (!enabled || !isSupported || RecognitionClass === null) {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
        recognitionRef.current = null
      }
      setIsListening(false)
      return
    }

    const recognition = new RecognitionClass()
    recognition.continuous = true
    recognition.interimResults = false
    recognition.lang = 'en-US'

    const handleResult = (rawEvent: unknown) => {
      const event = rawEvent as SpeechRecognitionResultEvent
      const transcript = event.results[event.resultIndex][0].transcript
      const command = matchCommand(transcript)
      if (command === null) return

      setLastCommand(command)
      const cb = callbacksRef.current
      if (command === 'pause') cb.onPause()
      else if (command === 'resume') cb.onResume()
      else if (command === 'faster') cb.onSpeedUp()
      else if (command === 'slower') cb.onSpeedDown()
      else if (command === 'restart') cb.onRestart()
    }

    const handleError = (rawEvent: unknown) => {
      const event = rawEvent as SpeechRecognitionErrorEv
      setError(`Voice recognition error: ${event.error}`)
      setIsListening(false)
    }

    const handleEnd = () => {
      // Auto-restart recognition in continuous mode if still enabled
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start()
        } catch {
          // Ignore — recognition may already be starting
        }
      }
    }

    recognition.addEventListener('result', handleResult)
    recognition.addEventListener('error', handleError)
    recognition.addEventListener('end', handleEnd)

    recognitionRef.current = recognition
    recognition.start()
    setIsListening(true)
    setError(null)

    return () => {
      recognition.removeEventListener('result', handleResult)
      recognition.removeEventListener('error', handleError)
      recognition.removeEventListener('end', handleEnd)
      recognitionRef.current = null
      recognition.stop()
      setIsListening(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, isSupported])

  return { isListening, lastCommand, isSupported, error }
}
