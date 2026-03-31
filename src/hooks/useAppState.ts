import { useState, useCallback } from 'react'
import type { AppState, AppMode } from '../types'
import { DEFAULT_SETTINGS } from '../types'

interface UseAppStateReturn {
  state: AppState
  setScript: (script: string) => void
  launch: () => void
  returnToEdit: () => void
  pause: () => void
  resume: () => void
  finish: () => void
  restart: () => void
  setSpeed: (speed: number) => void
  setFontSize: (size: number) => void
}

const INITIAL_STATE: AppState = {
  mode: 'Edit',
  script: '',
  settings: DEFAULT_SETTINGS,
}

export function useAppState(): UseAppStateReturn {
  const [state, setState] = useState<AppState>(INITIAL_STATE)

  const setScript = useCallback((script: string) => {
    setState(prev => ({ ...prev, script }))
  }, [])

  const setMode = useCallback((mode: AppMode) => {
    setState(prev => ({ ...prev, mode }))
  }, [])

  const launch = useCallback(() => {
    setState(prev => {
      if (prev.script.trim().length === 0) return prev
      return { ...prev, mode: 'Playing' as const }
    })
  }, [])

  const returnToEdit = useCallback(() => {
    setMode('Edit')
  }, [setMode])

  const pause = useCallback(() => {
    setState(prev =>
      prev.mode === 'Playing' ? { ...prev, mode: 'Paused' as const } : prev
    )
  }, [])

  const resume = useCallback(() => {
    setState(prev =>
      prev.mode === 'Paused' ? { ...prev, mode: 'Playing' as const } : prev
    )
  }, [])

  const finish = useCallback(() => {
    setMode('Done')
  }, [setMode])

  const restart = useCallback(() => {
    setMode('Playing')
  }, [setMode])

  const setSpeed = useCallback((speed: number) => {
    const clamped = Math.min(4.0, Math.max(0.25, speed))
    setState(prev => ({ ...prev, settings: { ...prev.settings, scrollSpeed: clamped } }))
  }, [])

  const setFontSize = useCallback((size: number) => {
    const clamped = Math.min(64, Math.max(16, size))
    setState(prev => ({ ...prev, settings: { ...prev.settings, fontSize: clamped } }))
  }, [])

  return { state, setScript, launch, returnToEdit, pause, resume, finish, restart, setSpeed, setFontSize }
}
