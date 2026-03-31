// Gesture classifier: pure function that maps MediaPipe results + position history -> GestureType
// Wave detection tracks wrist x-position reversals; swipe tracks rapid x-delta.

export type GestureType = 'wave' | 'thumbsUp' | 'swipeLeft' | 'swipeRight' | null

export interface WristPosition {
  x: number        // normalized 0-1
  timestamp: number // ms
}

export interface PositionHistory {
  positions: WristPosition[]
  lastGestureAt: number
}

// Minimal shape we need from MediaPipe GestureRecognizer output
export interface GestureCategory {
  categoryName: string
  score: number
}

export interface Landmark {
  x: number
  y: number
  z: number
}

export interface GestureRecognizerResult {
  gestures: GestureCategory[][]  // gestures[handIndex][0] is top gesture
  landmarks: Landmark[][]         // landmarks[handIndex][0] is wrist
}

const GESTURE_COOLDOWN_MS = 1000
const THUMB_UP_CONFIDENCE_THRESHOLD = 0.7
// Normalized x-delta that counts as a swipe (~150px on a 1000px viewport)
const SWIPE_NORMALIZED_THRESHOLD = 0.15
const SWIPE_DURATION_MS = 500
const WAVE_REVERSAL_WINDOW_MS = 1500
const WAVE_REVERSAL_MIN_COUNT = 2
const HISTORY_PRUNE_AGE_MS = 2000

export function createPositionHistory(): PositionHistory {
  return { positions: [], lastGestureAt: 0 }
}

function pruneOldPositions(history: PositionHistory, nowMs: number): void {
  const cutoff = nowMs - HISTORY_PRUNE_AGE_MS
  // Mutate in-place (contained scope)
  history.positions = history.positions.filter(p => p.timestamp >= cutoff)
}

function appendWristPosition(history: PositionHistory, result: GestureRecognizerResult, nowMs: number): void {
  if (result.landmarks.length === 0) return
  const wrist = result.landmarks[0][0]
  if (wrist === undefined) return
  history.positions.push({ x: wrist.x, timestamp: nowMs })
}

function detectSwipe(history: PositionHistory, nowMs: number): 'swipeLeft' | 'swipeRight' | null {
  const windowStart = nowMs - SWIPE_DURATION_MS
  const recentPositions = history.positions.filter(p => p.timestamp >= windowStart)
  if (recentPositions.length < 2) return null

  const first = recentPositions[0]
  const last = recentPositions[recentPositions.length - 1]
  const delta = last.x - first.x
  const duration = last.timestamp - first.timestamp

  // Require strictly less than SWIPE_DURATION_MS to qualify as fast swipe
  if (duration >= SWIPE_DURATION_MS) return null

  if (delta > SWIPE_NORMALIZED_THRESHOLD) return 'swipeRight'
  if (delta < -SWIPE_NORMALIZED_THRESHOLD) return 'swipeLeft'
  return null
}

function countReversals(positions: WristPosition[]): number {
  if (positions.length < 3) return 0

  let reversals = 0
  let prevDelta = positions[1].x - positions[0].x

  for (let i = 2; i < positions.length; i++) {
    const delta = positions[i].x - positions[i - 1].x
    // Reversal: sign changed and both deltas are non-trivial (> 0.005)
    if (
      Math.abs(prevDelta) > 0.005 &&
      Math.abs(delta) > 0.005 &&
      prevDelta * delta < 0
    ) {
      reversals++
      prevDelta = delta
    } else if (Math.abs(delta) > 0.005) {
      prevDelta = delta
    }
  }

  return reversals
}

function detectWave(history: PositionHistory, nowMs: number): boolean {
  const windowStart = nowMs - WAVE_REVERSAL_WINDOW_MS
  const windowPositions = history.positions.filter(p => p.timestamp >= windowStart)
  return countReversals(windowPositions) >= WAVE_REVERSAL_MIN_COUNT
}

/**
 * Classify a MediaPipe gesture result into a high-level GestureType.
 * Mutates history (appends position, prunes old entries, updates lastGestureAt).
 * Returns null if no gesture is recognized or cooldown is active.
 */
export function classifyGesture(
  result: GestureRecognizerResult,
  history: PositionHistory,
  nowMs: number,
): GestureType {
  // Prune stale positions before appending new one
  pruneOldPositions(history, nowMs)
  // Record wrist position for movement tracking
  appendWristPosition(history, result, nowMs)

  if (result.gestures.length === 0) return null

  const topGesture = result.gestures[0][0]
  if (topGesture === undefined) return null

  // Cooldown check: prevent gesture spam
  const elapsedSinceLastGesture = nowMs - history.lastGestureAt
  if (history.lastGestureAt > 0 && elapsedSinceLastGesture < GESTURE_COOLDOWN_MS) {
    return null
  }

  const { categoryName, score } = topGesture
  let classified: GestureType = null

  if (categoryName === 'Thumb_Up' && score > THUMB_UP_CONFIDENCE_THRESHOLD) {
    classified = 'thumbsUp'
  } else if (categoryName === 'Open_Palm') {
    // Check swipe first (faster movement takes priority over wave)
    const swipe = detectSwipe(history, nowMs)
    if (swipe !== null) {
      classified = swipe
    } else if (detectWave(history, nowMs)) {
      classified = 'wave'
    }
  }

  if (classified !== null) {
    history.lastGestureAt = nowMs
  }

  return classified
}
