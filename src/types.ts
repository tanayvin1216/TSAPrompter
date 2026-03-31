// App mode discriminated union — no enums per erasableSyntaxOnly constraint
export type AppMode = 'Edit' | 'Playing' | 'Paused' | 'Done'

export const APP_MODES = {
  EDIT: 'Edit',
  PLAYING: 'Playing',
  PAUSED: 'Paused',
  DONE: 'Done',
} as const satisfies Record<string, AppMode>

export interface TeleprompterSettings {
  scrollSpeed: number   // 0.25 to 4.0, default 1.0
  fontSize: number      // 16 to 64, default 32
}

export const DEFAULT_SETTINGS: TeleprompterSettings = {
  scrollSpeed: 1.0,
  fontSize: 32,
}

export interface AppState {
  mode: AppMode
  script: string
  settings: TeleprompterSettings
}

export interface SavedScript {
  id: string
  name: string
  content: string
  savedAt: string   // ISO 8601 timestamp
}

// Feature availability — used by feature toggle panel (Story 10)
export type FeatureStatus = 'inactive' | 'active' | 'unsupported' | 'calibrating'

export interface FeatureState {
  eyeTracking: FeatureStatus
  voiceCommands: FeatureStatus
  handGestures: FeatureStatus
  speechPacedScroll: FeatureStatus
}

export const DEFAULT_FEATURE_STATE: FeatureState = {
  eyeTracking: 'inactive',
  voiceCommands: 'inactive',
  handGestures: 'inactive',
  speechPacedScroll: 'inactive',
}
