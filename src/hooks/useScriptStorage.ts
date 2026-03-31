import { useState } from 'react'
import type { SavedScript } from '../types'

const STORAGE_KEY = 'visionflowstudio:scripts'

function isValidScript(value: unknown): value is SavedScript {
  if (typeof value !== 'object' || value === null) return false
  const obj = value as Record<string, unknown>
  return (
    typeof obj['id'] === 'string' &&
    typeof obj['name'] === 'string' &&
    typeof obj['content'] === 'string' &&
    typeof obj['savedAt'] === 'string'
  )
}

function loadFromStorage(): SavedScript[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isValidScript)
  } catch {
    return []
  }
}

function persistToStorage(scripts: SavedScript[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(scripts))
}

interface UseScriptStorageReturn {
  scripts: SavedScript[]
  saveScript: (content: string, name: string) => void
  loadScript: (id: string) => string | null
  deleteScript: (id: string) => void
}

export function useScriptStorage(): UseScriptStorageReturn {
  const [scripts, setScripts] = useState<SavedScript[]>(loadFromStorage)

  const saveScript = (content: string, name: string) => {
    const newScript: SavedScript = {
      id: `script-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name,
      content,
      savedAt: new Date().toISOString(),
    }
    setScripts(prev => {
      const updated = [...prev, newScript]
      persistToStorage(updated)
      return updated
    })
  }

  const loadScript = (id: string): string | null => {
    const found = scripts.find(s => s.id === id)
    return found ? found.content : null
  }

  const deleteScript = (id: string) => {
    const updated = scripts.filter(s => s.id !== id)
    setScripts(updated)
    persistToStorage(updated)
  }

  return { scripts, saveScript, loadScript, deleteScript }
}
