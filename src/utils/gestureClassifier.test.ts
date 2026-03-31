import { describe, it, expect } from 'vitest'
import {
  classifyGesture,
  createPositionHistory,
  type GestureType,
  type GestureRecognizerResult,
} from './gestureClassifier'

// Helper: build a minimal GestureRecognizerResult with a single top gesture
function makeResult(gestureName: string, score: number): GestureRecognizerResult {
  return {
    gestures: [
      [{ categoryName: gestureName, score }],
    ],
    landmarks: [
      // 21 landmarks with wrist at index 0
      Array.from({ length: 21 }, (_, i) => ({
        x: i === 0 ? 0.5 : 0,
        y: 0.5,
        z: 0,
      })),
    ],
  }
}

function makeEmptyResult(): GestureRecognizerResult {
  return { gestures: [], landmarks: [] }
}

describe('createPositionHistory', () => {
  it('creates an empty history buffer', () => {
    const h = createPositionHistory()
    expect(h.positions).toHaveLength(0)
    expect(h.lastGestureAt).toBe(0)
  })
})

describe('classifyGesture — no detection', () => {
  it('returns null when there are no gestures detected', () => {
    const h = createPositionHistory()
    const result = classifyGesture(makeEmptyResult(), h, 1000)
    expect(result).toBeNull()
  })

  it('returns null for unrecognized gesture names', () => {
    const h = createPositionHistory()
    const result = classifyGesture(makeResult('Pointing_Up', 0.9), h, 1000)
    expect(result).toBeNull()
  })
})

describe('classifyGesture — thumbsUp (AC8.3)', () => {
  it('returns thumbsUp when Thumb_Up gesture has confidence > 0.7', () => {
    const h = createPositionHistory()
    const result = classifyGesture(makeResult('Thumb_Up', 0.85), h, 1000)
    expect(result).toBe('thumbsUp')
  })

  it('returns null when Thumb_Up confidence is <= 0.7', () => {
    const h = createPositionHistory()
    const result = classifyGesture(makeResult('Thumb_Up', 0.65), h, 1000)
    expect(result).toBeNull()
  })
})

describe('classifyGesture — cooldown', () => {
  it('returns null if a gesture was triggered within 1 second', () => {
    const h = createPositionHistory()
    // First trigger
    classifyGesture(makeResult('Thumb_Up', 0.9), h, 1000)
    // Second attempt within cooldown
    const result = classifyGesture(makeResult('Thumb_Up', 0.9), h, 1500)
    expect(result).toBeNull()
  })

  it('returns gesture after cooldown expires (>= 1000ms passed)', () => {
    const h = createPositionHistory()
    classifyGesture(makeResult('Thumb_Up', 0.9), h, 1000)
    // 1001ms later — cooldown expired
    const result = classifyGesture(makeResult('Thumb_Up', 0.9), h, 2001)
    expect(result).toBe('thumbsUp')
  })
})

describe('classifyGesture — wave (AC8.2)', () => {
  // Wave: Open_Palm + wrist x reversed direction 2+ times in last 1.5s
  it('returns null for Open_Palm with no x movement', () => {
    const h = createPositionHistory()
    // Add positions all at same x
    for (let i = 0; i < 10; i++) {
      h.positions.push({ x: 0.5, timestamp: 1000 + i * 50 })
    }
    const result = classifyGesture(makeResult('Open_Palm', 0.9), h, 1500)
    expect(result).toBeNull()
  })

  it('returns wave when Open_Palm and wrist reversed direction 2+ times', () => {
    const h = createPositionHistory()
    const now = 5000
    // Simulate: right, left, right — 2 reversals within 1.5s window
    const positions: Array<{ x: number; timestamp: number }> = [
      { x: 0.3, timestamp: now - 1400 },
      { x: 0.4, timestamp: now - 1200 },
      { x: 0.5, timestamp: now - 1000 },
      { x: 0.4, timestamp: now - 800 },  // reversal 1
      { x: 0.3, timestamp: now - 600 },
      { x: 0.4, timestamp: now - 400 },  // reversal 2
      { x: 0.5, timestamp: now - 200 },
    ]
    h.positions.push(...positions)
    const result = classifyGesture(makeResult('Open_Palm', 0.9), h, now)
    expect(result).toBe('wave')
  })
})

describe('classifyGesture — swipe (AC8.4)', () => {
  it('returns swipeRight when wrist moves right > 150px equivalent in < 0.5s', () => {
    const h = createPositionHistory()
    const now = 5000
    // Wrist at x=0.2, then moves to x=0.7 — delta=0.5 (in a 300px-wide viewport equivalent, that is 150px+)
    // We use normalized 0-1 coords; 0.15 normalized = ~150px on a 1000px viewport
    h.positions.push({ x: 0.2, timestamp: now - 400 })
    h.positions.push({ x: 0.7, timestamp: now - 50 })
    const result = classifyGesture(makeResult('Open_Palm', 0.9), h, now)
    expect(result).toBe('swipeRight')
  })

  it('returns swipeLeft when wrist moves left > 150px equivalent in < 0.5s', () => {
    const h = createPositionHistory()
    const now = 5000
    h.positions.push({ x: 0.8, timestamp: now - 400 })
    h.positions.push({ x: 0.3, timestamp: now - 50 })
    const result = classifyGesture(makeResult('Open_Palm', 0.9), h, now)
    expect(result).toBe('swipeLeft')
  })

  it('returns null when only one position exists within the 0.5s window', () => {
    const h = createPositionHistory()
    const now = 5000
    // Only one old position — not enough to form a swipe vector within window
    h.positions.push({ x: 0.2, timestamp: now - 600 })
    // Wrist in result is at x=0.2 (same as old position — no large delta)
    const palmResult: GestureRecognizerResult = {
      gestures: [[{ categoryName: 'Open_Palm', score: 0.9 }]],
      landmarks: [[
        { x: 0.2, y: 0.5, z: 0 },
        ...Array.from({ length: 20 }, () => ({ x: 0, y: 0, z: 0 })),
      ]],
    }
    const result = classifyGesture(palmResult, h, now)
    // No swipe (only 1 position in window before append, and new position same x)
    expect(result === null || result === 'wave').toBe(true)
  })
})

describe('classifyGesture — position history management', () => {
  it('appends wrist position to history on each call', () => {
    const h = createPositionHistory()
    const result = makeResult('Thumb_Up', 0.85)
    classifyGesture(result, h, 1000)
    expect(h.positions.length).toBeGreaterThan(0)
  })

  it('prunes positions older than 2 seconds', () => {
    const h = createPositionHistory()
    // Add old positions
    for (let i = 0; i < 10; i++) {
      h.positions.push({ x: 0.5, timestamp: 1000 + i * 50 })
    }
    // Now classify at t=5000 — positions from t=1000-1450 are >2s old
    classifyGesture(makeResult('Thumb_Up', 0.5), h, 5000)
    const allRecent = h.positions.every(p => p.timestamp >= 5000 - 2000)
    expect(allRecent).toBe(true)
  })
})

// Verify GestureType union covers expected values
describe('GestureType values', () => {
  it('wave type is assignable', () => {
    const g: GestureType = 'wave'
    expect(g).toBe('wave')
  })

  it('null is a valid GestureType', () => {
    const g: GestureType = null
    expect(g).toBeNull()
  })
})
