import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import VoiceCommandIndicator from './VoiceCommandIndicator'

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('VoiceCommandIndicator (AC7.5)', () => {
  it('renders nothing when lastCommand is null', () => {
    const { container } = render(
      <VoiceCommandIndicator lastCommand={null} />
    )
    // No visible content
    expect(container.firstChild).toBeNull()
  })

  it('renders the command text when lastCommand is set', () => {
    render(<VoiceCommandIndicator lastCommand="pause" />)
    expect(screen.getByText(/pause/i)).toBeTruthy()
  })

  it('renders "faster" when lastCommand is "faster"', () => {
    render(<VoiceCommandIndicator lastCommand="faster" />)
    expect(screen.getByText(/faster/i)).toBeTruthy()
  })

  it('renders "restart" when lastCommand is "restart"', () => {
    render(<VoiceCommandIndicator lastCommand="restart" />)
    expect(screen.getByText(/restart/i)).toBeTruthy()
  })

  it('hides the indicator after the display duration elapses', () => {
    const { container } = render(
      <VoiceCommandIndicator lastCommand="pause" displayMs={2000} />
    )
    // Initially visible
    expect(screen.getByText(/pause/i)).toBeTruthy()
    // After 2s the indicator should disappear
    act(() => { vi.advanceTimersByTime(2100) })
    expect(container.firstChild).toBeNull()
  })

  it('resets the timer when lastCommand changes', () => {
    const { rerender } = render(
      <VoiceCommandIndicator lastCommand="pause" displayMs={2000} />
    )
    act(() => { vi.advanceTimersByTime(1500) })
    // Change command — timer should reset
    rerender(<VoiceCommandIndicator lastCommand="faster" displayMs={2000} />)
    act(() => { vi.advanceTimersByTime(1500) })
    // Should still be visible (only 1.5s since the new command)
    expect(screen.getByText(/faster/i)).toBeTruthy()
  })
})
