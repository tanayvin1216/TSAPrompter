import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useVoiceCommands } from './useVoiceCommands'

// --- Mock SpeechRecognition ---
// jsdom does not implement SpeechRecognition; we provide a minimal mock.
type RecognitionEventName = 'result' | 'end' | 'error'

class MockSpeechRecognition {
  continuous = false
  interimResults = false
  lang = ''

  private listeners: Record<RecognitionEventName, ((...args: unknown[]) => void)[]> = {
    result: [],
    end: [],
    error: [],
  }

  start = vi.fn()
  stop = vi.fn()
  abort = vi.fn()

  addEventListener(event: RecognitionEventName, handler: (...args: unknown[]) => void) {
    this.listeners[event].push(handler)
  }

  removeEventListener(event: RecognitionEventName, handler: (...args: unknown[]) => void) {
    this.listeners[event] = this.listeners[event].filter(h => h !== handler)
  }

  // Test helpers — fire synthetic events
  fireResult(transcript: string) {
    const event = {
      results: [
        [{ transcript }] as unknown as SpeechRecognitionResult,
      ] as unknown as SpeechRecognitionResultList,
      resultIndex: 0,
    }
    this.listeners.result.forEach(h => h(event))
  }

  fireError(error: string) {
    this.listeners.error.forEach(h => h({ error }))
  }

  fireEnd() {
    this.listeners.end.forEach(h => h({}))
  }
}

let mockRecognitionInstance: MockSpeechRecognition | null = null

// A real constructor class that captures the created instance
class CapturingRecognitionClass extends MockSpeechRecognition {
  constructor() {
    super()
    mockRecognitionInstance = this
  }
}

beforeEach(() => {
  mockRecognitionInstance = null
  vi.stubGlobal('SpeechRecognition', CapturingRecognitionClass)
  vi.stubGlobal('webkitSpeechRecognition', undefined)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('useVoiceCommands — isSupported', () => {
  it('reports isSupported=true when SpeechRecognition exists in window', () => {
    const callbacks = {
      onPause: vi.fn(),
      onResume: vi.fn(),
      onSpeedUp: vi.fn(),
      onSpeedDown: vi.fn(),
      onRestart: vi.fn(),
    }
    const { result } = renderHook(() => useVoiceCommands({ enabled: false, callbacks }))
    expect(result.current.isSupported).toBe(true)
  })

  it('reports isSupported=false when SpeechRecognition is absent (AC7.6)', () => {
    vi.stubGlobal('SpeechRecognition', undefined)
    vi.stubGlobal('webkitSpeechRecognition', undefined)
    const callbacks = {
      onPause: vi.fn(),
      onResume: vi.fn(),
      onSpeedUp: vi.fn(),
      onSpeedDown: vi.fn(),
      onRestart: vi.fn(),
    }
    const { result } = renderHook(() => useVoiceCommands({ enabled: false, callbacks }))
    expect(result.current.isSupported).toBe(false)
  })
})

describe('useVoiceCommands — isListening', () => {
  it('is not listening when enabled=false', () => {
    const callbacks = {
      onPause: vi.fn(),
      onResume: vi.fn(),
      onSpeedUp: vi.fn(),
      onSpeedDown: vi.fn(),
      onRestart: vi.fn(),
    }
    const { result } = renderHook(() => useVoiceCommands({ enabled: false, callbacks }))
    expect(result.current.isListening).toBe(false)
  })

  it('starts listening when enabled=true and supported', () => {
    const callbacks = {
      onPause: vi.fn(),
      onResume: vi.fn(),
      onSpeedUp: vi.fn(),
      onSpeedDown: vi.fn(),
      onRestart: vi.fn(),
    }
    const { result } = renderHook(() => useVoiceCommands({ enabled: true, callbacks }))
    expect(result.current.isListening).toBe(true)
    expect(mockRecognitionInstance?.start).toHaveBeenCalled()
  })
})

describe('useVoiceCommands — command recognition', () => {
  const makeCallbacks = () => ({
    onPause: vi.fn(),
    onResume: vi.fn(),
    onSpeedUp: vi.fn(),
    onSpeedDown: vi.fn(),
    onRestart: vi.fn(),
  })

  it('calls onPause when transcript includes "pause" (AC7.1)', () => {
    const callbacks = makeCallbacks()
    renderHook(() => useVoiceCommands({ enabled: true, callbacks }))
    act(() => { mockRecognitionInstance?.fireResult('please pause now') })
    expect(callbacks.onPause).toHaveBeenCalled()
  })

  it('calls onResume when transcript includes "resume" (AC7.2)', () => {
    const callbacks = makeCallbacks()
    renderHook(() => useVoiceCommands({ enabled: true, callbacks }))
    act(() => { mockRecognitionInstance?.fireResult('okay resume please') })
    expect(callbacks.onResume).toHaveBeenCalled()
  })

  it('calls onResume when transcript includes "continue" (AC7.2)', () => {
    const callbacks = makeCallbacks()
    renderHook(() => useVoiceCommands({ enabled: true, callbacks }))
    act(() => { mockRecognitionInstance?.fireResult('continue reading') })
    expect(callbacks.onResume).toHaveBeenCalled()
  })

  it('calls onSpeedUp when transcript includes "faster" (AC7.3)', () => {
    const callbacks = makeCallbacks()
    renderHook(() => useVoiceCommands({ enabled: true, callbacks }))
    act(() => { mockRecognitionInstance?.fireResult('go faster') })
    expect(callbacks.onSpeedUp).toHaveBeenCalled()
  })

  it('calls onSpeedDown when transcript includes "slower" (AC7.3)', () => {
    const callbacks = makeCallbacks()
    renderHook(() => useVoiceCommands({ enabled: true, callbacks }))
    act(() => { mockRecognitionInstance?.fireResult('go slower please') })
    expect(callbacks.onSpeedDown).toHaveBeenCalled()
  })

  it('calls onRestart when transcript includes "restart" (AC7.4)', () => {
    const callbacks = makeCallbacks()
    renderHook(() => useVoiceCommands({ enabled: true, callbacks }))
    act(() => { mockRecognitionInstance?.fireResult('restart from the beginning') })
    expect(callbacks.onRestart).toHaveBeenCalled()
  })

  it('sets lastCommand to the recognized command (AC7.5)', () => {
    const callbacks = makeCallbacks()
    const { result } = renderHook(() => useVoiceCommands({ enabled: true, callbacks }))
    act(() => { mockRecognitionInstance?.fireResult('please pause') })
    expect(result.current.lastCommand).toBe('pause')
  })

  it('does not fire any callback for unrecognized transcript', () => {
    const callbacks = makeCallbacks()
    renderHook(() => useVoiceCommands({ enabled: true, callbacks }))
    act(() => { mockRecognitionInstance?.fireResult('hello world this is gibberish') })
    expect(callbacks.onPause).not.toHaveBeenCalled()
    expect(callbacks.onResume).not.toHaveBeenCalled()
    expect(callbacks.onSpeedUp).not.toHaveBeenCalled()
    expect(callbacks.onSpeedDown).not.toHaveBeenCalled()
    expect(callbacks.onRestart).not.toHaveBeenCalled()
  })
})

describe('useVoiceCommands — error state (AC7.6)', () => {
  it('sets error when recognition fires an error event', () => {
    const callbacks = {
      onPause: vi.fn(),
      onResume: vi.fn(),
      onSpeedUp: vi.fn(),
      onSpeedDown: vi.fn(),
      onRestart: vi.fn(),
    }
    const { result } = renderHook(() => useVoiceCommands({ enabled: true, callbacks }))
    act(() => { mockRecognitionInstance?.fireError('not-allowed') })
    expect(result.current.error).toBeTruthy()
  })
})

describe('useVoiceCommands — cleanup', () => {
  it('calls stop on the recognition instance when enabled switches to false', () => {
    const callbacks = {
      onPause: vi.fn(),
      onResume: vi.fn(),
      onSpeedUp: vi.fn(),
      onSpeedDown: vi.fn(),
      onRestart: vi.fn(),
    }
    const { rerender } = renderHook(
      ({ enabled }: { enabled: boolean }) => useVoiceCommands({ enabled, callbacks }),
      { initialProps: { enabled: true } }
    )
    const instance = mockRecognitionInstance
    act(() => { rerender({ enabled: false }) })
    expect(instance?.stop).toHaveBeenCalled()
  })
})
