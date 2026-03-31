import { describe, it, expect } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useAppState } from './useAppState'

describe('useAppState — initial state', () => {
  it('starts in Edit mode', () => {
    const { result } = renderHook(() => useAppState())
    expect(result.current.state.mode).toBe('Edit')
  })

  it('starts with an empty script', () => {
    const { result } = renderHook(() => useAppState())
    expect(result.current.state.script).toBe('')
  })

  it('starts with default settings', () => {
    const { result } = renderHook(() => useAppState())
    expect(result.current.state.settings.scrollSpeed).toBe(1.0)
    expect(result.current.state.settings.fontSize).toBe(32)
  })
})

describe('useAppState — setScript', () => {
  it('updates the script text', () => {
    const { result } = renderHook(() => useAppState())
    act(() => result.current.setScript('Hello world'))
    expect(result.current.state.script).toBe('Hello world')
  })
})

describe('useAppState — launch (AC2.2)', () => {
  it('transitions from Edit to Playing mode', () => {
    const { result } = renderHook(() => useAppState())
    act(() => result.current.setScript('My script content'))
    act(() => result.current.launch())
    expect(result.current.state.mode).toBe('Playing')
  })

  it('does nothing when script is empty (AC2.4)', () => {
    const { result } = renderHook(() => useAppState())
    act(() => result.current.launch())
    expect(result.current.state.mode).toBe('Edit')
  })

  it('does nothing when script is whitespace-only (AC2.4)', () => {
    const { result } = renderHook(() => useAppState())
    act(() => result.current.setScript('   '))
    act(() => result.current.launch())
    expect(result.current.state.mode).toBe('Edit')
  })
})

describe('useAppState — returnToEdit (AC2.3)', () => {
  it('transitions from Playing mode back to Edit', () => {
    const { result } = renderHook(() => useAppState())
    act(() => result.current.setScript('Test script'))
    act(() => result.current.launch())
    act(() => result.current.returnToEdit())
    expect(result.current.state.mode).toBe('Edit')
  })

  it('preserves the script when returning to Edit', () => {
    const { result } = renderHook(() => useAppState())
    act(() => result.current.setScript('My precious script'))
    act(() => result.current.launch())
    act(() => result.current.returnToEdit())
    expect(result.current.state.script).toBe('My precious script')
  })

  it('transitions from Paused mode back to Edit', () => {
    const { result } = renderHook(() => useAppState())
    act(() => result.current.setScript('Test script'))
    act(() => result.current.launch())
    act(() => result.current.pause())
    act(() => result.current.returnToEdit())
    expect(result.current.state.mode).toBe('Edit')
  })
})

describe('useAppState — pause/resume (AC3.4)', () => {
  it('transitions from Playing to Paused', () => {
    const { result } = renderHook(() => useAppState())
    act(() => result.current.setScript('Test'))
    act(() => result.current.launch())
    act(() => result.current.pause())
    expect(result.current.state.mode).toBe('Paused')
  })

  it('transitions from Paused to Playing', () => {
    const { result } = renderHook(() => useAppState())
    act(() => result.current.setScript('Test'))
    act(() => result.current.launch())
    act(() => result.current.pause())
    act(() => result.current.resume())
    expect(result.current.state.mode).toBe('Playing')
  })
})

describe('useAppState — finish (AC3.3)', () => {
  it('transitions from Playing to Done', () => {
    const { result } = renderHook(() => useAppState())
    act(() => result.current.setScript('Test'))
    act(() => result.current.launch())
    act(() => result.current.finish())
    expect(result.current.state.mode).toBe('Done')
  })
})

describe('useAppState — setSpeed (AC4.1)', () => {
  it('updates scrollSpeed and clamps to minimum 0.25', () => {
    const { result } = renderHook(() => useAppState())
    act(() => result.current.setSpeed(0.1))
    expect(result.current.state.settings.scrollSpeed).toBe(0.25)
  })

  it('updates scrollSpeed and clamps to maximum 4.0', () => {
    const { result } = renderHook(() => useAppState())
    act(() => result.current.setSpeed(5.0))
    expect(result.current.state.settings.scrollSpeed).toBe(4.0)
  })

  it('sets scrollSpeed within range', () => {
    const { result } = renderHook(() => useAppState())
    act(() => result.current.setSpeed(2.5))
    expect(result.current.state.settings.scrollSpeed).toBe(2.5)
  })
})

describe('useAppState — setFontSize (AC4.2)', () => {
  it('updates fontSize and clamps to minimum 16', () => {
    const { result } = renderHook(() => useAppState())
    act(() => result.current.setFontSize(10))
    expect(result.current.state.settings.fontSize).toBe(16)
  })

  it('updates fontSize and clamps to maximum 64', () => {
    const { result } = renderHook(() => useAppState())
    act(() => result.current.setFontSize(100))
    expect(result.current.state.settings.fontSize).toBe(64)
  })

  it('sets fontSize within range', () => {
    const { result } = renderHook(() => useAppState())
    act(() => result.current.setFontSize(48))
    expect(result.current.state.settings.fontSize).toBe(48)
  })
})

describe('useAppState — restart (AC3.5)', () => {
  it('transitions from Done to Playing', () => {
    const { result } = renderHook(() => useAppState())
    act(() => result.current.setScript('Test'))
    act(() => result.current.launch())
    act(() => result.current.finish())
    act(() => result.current.restart())
    expect(result.current.state.mode).toBe('Playing')
  })

  it('transitions from Paused to Playing', () => {
    const { result } = renderHook(() => useAppState())
    act(() => result.current.setScript('Test'))
    act(() => result.current.launch())
    act(() => result.current.pause())
    act(() => result.current.restart())
    expect(result.current.state.mode).toBe('Playing')
  })
})
