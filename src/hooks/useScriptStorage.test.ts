import { renderHook, act } from '@testing-library/react'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useScriptStorage } from './useScriptStorage'

const STORAGE_KEY = 'visionflowstudio:scripts'

// Mock localStorage — jsdom in this Vitest version doesn't expose a full localStorage API
const localStorageStore: Record<string, string> = {}
const localStorageMock = {
  getItem: vi.fn((key: string) => localStorageStore[key] ?? null),
  setItem: vi.fn((key: string, value: string) => { localStorageStore[key] = value }),
  removeItem: vi.fn((key: string) => { delete localStorageStore[key] }),
}
Object.defineProperty(globalThis, 'localStorage', {
  value: localStorageMock,
  writable: true,
})

describe('useScriptStorage', () => {
  beforeEach(() => {
    // Clear the in-memory store and reset call counts
    Object.keys(localStorageStore).forEach(key => delete localStorageStore[key])
    vi.clearAllMocks()
  })

  it('starts with an empty scripts list when localStorage is empty', () => {
    const { result } = renderHook(() => useScriptStorage())
    expect(result.current.scripts).toEqual([])
  })

  it('saveScript persists a script to localStorage with a name and timestamp (AC5.1)', () => {
    const { result } = renderHook(() => useScriptStorage())
    act(() => {
      result.current.saveScript('My awesome script', 'Intro Talk')
    })
    expect(result.current.scripts).toHaveLength(1)
    expect(result.current.scripts[0].name).toBe('Intro Talk')
    expect(result.current.scripts[0].content).toBe('My awesome script')
    expect(result.current.scripts[0].savedAt).toBeTruthy()
    expect(result.current.scripts[0].id).toBeTruthy()
  })

  it('persists scripts to localStorage so they survive a remount (AC5.1)', () => {
    const { result: first } = renderHook(() => useScriptStorage())
    act(() => {
      first.current.saveScript('Script content', 'My Script')
    })

    const { result: second } = renderHook(() => useScriptStorage())
    expect(second.current.scripts).toHaveLength(1)
    expect(second.current.scripts[0].name).toBe('My Script')
  })

  it('loadScript returns the content of a saved script (AC5.2)', () => {
    const { result } = renderHook(() => useScriptStorage())
    act(() => {
      result.current.saveScript('Hello world script', 'Hello')
    })
    const id = result.current.scripts[0].id
    const content = result.current.loadScript(id)
    expect(content).toBe('Hello world script')
  })

  it('loadScript returns null for an unknown id', () => {
    const { result } = renderHook(() => useScriptStorage())
    const content = result.current.loadScript('non-existent-id')
    expect(content).toBeNull()
  })

  it('deleteScript removes a script from the list (AC5.4)', () => {
    const { result } = renderHook(() => useScriptStorage())
    act(() => {
      result.current.saveScript('To be deleted', 'Delete Me')
    })
    const id = result.current.scripts[0].id
    act(() => {
      result.current.deleteScript(id)
    })
    expect(result.current.scripts).toHaveLength(0)
  })

  it('deleteScript persists the removal to localStorage (AC5.4)', () => {
    const { result: first } = renderHook(() => useScriptStorage())
    act(() => {
      first.current.saveScript('Content', 'Name')
    })
    const id = first.current.scripts[0].id
    act(() => {
      first.current.deleteScript(id)
    })

    const { result: second } = renderHook(() => useScriptStorage())
    expect(second.current.scripts).toHaveLength(0)
  })

  it('stores multiple scripts (AC5.2)', () => {
    const { result } = renderHook(() => useScriptStorage())
    act(() => {
      result.current.saveScript('Script A', 'Name A')
      result.current.saveScript('Script B', 'Name B')
    })
    expect(result.current.scripts).toHaveLength(2)
  })

  it('reads initial scripts from localStorage key', () => {
    const scripts = [{ id: 'abc', name: 'Stored', content: 'X', savedAt: '2025-01-01T00:00:00Z' }]
    localStorageMock.setItem(STORAGE_KEY, JSON.stringify(scripts))
    const { result } = renderHook(() => useScriptStorage())
    expect(result.current.scripts).toHaveLength(1)
    expect(result.current.scripts[0].name).toBe('Stored')
  })
})
