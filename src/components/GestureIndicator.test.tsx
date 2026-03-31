import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import GestureIndicator from './GestureIndicator'
import type { GestureType } from '../utils/gestureClassifier'

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('GestureIndicator (AC8.5)', () => {
  it('renders nothing when gesture is null', () => {
    const { container } = render(<GestureIndicator gesture={null} />)
    expect(container.firstChild).toBeNull()
  })

  it('renders indicator with wave gesture text', () => {
    render(<GestureIndicator gesture="wave" />)
    expect(screen.getByText(/wave/i)).toBeTruthy()
  })

  it('renders indicator with thumbsUp gesture text', () => {
    render(<GestureIndicator gesture="thumbsUp" />)
    expect(screen.getByText(/thumb/i)).toBeTruthy()
  })

  it('renders indicator for swipeLeft', () => {
    render(<GestureIndicator gesture="swipeLeft" />)
    expect(screen.getByText(/swipe/i)).toBeTruthy()
  })

  it('renders indicator for swipeRight', () => {
    render(<GestureIndicator gesture="swipeRight" />)
    expect(screen.getByText(/swipe/i)).toBeTruthy()
  })

  it('shows a status consequence label for wave (paused)', () => {
    render(<GestureIndicator gesture="wave" />)
    // The HUD shows "WAVE — PAUSED" per PLAN.md spec
    expect(screen.getByText(/pause/i)).toBeTruthy()
  })

  it('shows a status consequence label for thumbsUp (resumed)', () => {
    render(<GestureIndicator gesture="thumbsUp" />)
    expect(screen.getByText(/resum/i)).toBeTruthy()
  })

  it('hides after the display duration elapses', () => {
    const { container } = render(<GestureIndicator gesture="wave" displayMs={2000} />)
    expect(screen.getByText(/wave/i)).toBeTruthy()
    act(() => { vi.advanceTimersByTime(2100) })
    expect(container.firstChild).toBeNull()
  })

  it('resets timer when gesture changes', () => {
    const { rerender } = render(<GestureIndicator gesture="wave" displayMs={2000} />)
    act(() => { vi.advanceTimersByTime(1500) })
    rerender(<GestureIndicator gesture={'thumbsUp' as GestureType} displayMs={2000} />)
    act(() => { vi.advanceTimersByTime(1500) })
    // Still visible — timer was reset
    expect(screen.getByText(/thumb/i)).toBeTruthy()
  })

  it('has role=status for accessibility', () => {
    render(<GestureIndicator gesture="wave" />)
    const el = screen.getByRole('status')
    expect(el).toBeTruthy()
  })
})
