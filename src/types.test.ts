import { describe, it, expect } from 'vitest'
import type {
  AppState,
  TeleprompterSettings,
  SavedScript,
} from './types'

describe('AppMode discriminated union', () => {
  it('allows creating an Edit mode state', () => {
    const state: AppState = {
      mode: 'Edit',
      script: 'Hello world',
      settings: { scrollSpeed: 1.0, fontSize: 32 },
    }
    expect(state.mode).toBe('Edit')
  })

  it('allows creating a Playing mode state', () => {
    const state: AppState = {
      mode: 'Playing',
      script: 'Hello world',
      settings: { scrollSpeed: 1.0, fontSize: 32 },
    }
    expect(state.mode).toBe('Playing')
  })

  it('allows creating a Paused mode state', () => {
    const state: AppState = {
      mode: 'Paused',
      script: 'Hello world',
      settings: { scrollSpeed: 1.0, fontSize: 32 },
    }
    expect(state.mode).toBe('Paused')
  })

  it('allows creating a Done mode state', () => {
    const state: AppState = {
      mode: 'Done',
      script: 'Hello world',
      settings: { scrollSpeed: 1.0, fontSize: 32 },
    }
    expect(state.mode).toBe('Done')
  })
})

describe('TeleprompterSettings', () => {
  it('has scrollSpeed and fontSize', () => {
    const settings: TeleprompterSettings = {
      scrollSpeed: 1.5,
      fontSize: 32,
    }
    expect(settings.scrollSpeed).toBe(1.5)
    expect(settings.fontSize).toBe(32)
  })
})

describe('SavedScript', () => {
  it('has id, name, content, and savedAt', () => {
    const script: SavedScript = {
      id: 'abc-123',
      name: 'My Script',
      content: 'Once upon a time...',
      savedAt: new Date().toISOString(),
    }
    expect(script.id).toBe('abc-123')
    expect(script.name).toBe('My Script')
  })
})
