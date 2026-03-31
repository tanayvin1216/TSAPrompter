import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import FeatureTogglePanel from './FeatureTogglePanel'
import type { FeatureState } from '../types'
import { DEFAULT_FEATURE_STATE } from '../types'

const noopToggle = vi.fn()

describe('FeatureTogglePanel (AC10.2)', () => {
  it('renders a toggle for eye tracking', () => {
    render(
      <FeatureTogglePanel features={DEFAULT_FEATURE_STATE} onToggle={noopToggle} />
    )
    expect(screen.getByText(/eye tracking/i)).toBeTruthy()
  })

  it('renders a toggle for voice commands', () => {
    render(
      <FeatureTogglePanel features={DEFAULT_FEATURE_STATE} onToggle={noopToggle} />
    )
    expect(screen.getByText(/voice commands/i)).toBeTruthy()
  })

  it('renders a toggle for hand gestures', () => {
    render(
      <FeatureTogglePanel features={DEFAULT_FEATURE_STATE} onToggle={noopToggle} />
    )
    expect(screen.getByText(/hand gestures/i)).toBeTruthy()
  })

  it('renders a toggle for speech-paced scroll', () => {
    render(
      <FeatureTogglePanel features={DEFAULT_FEATURE_STATE} onToggle={noopToggle} />
    )
    expect(screen.getByText(/speech.paced scroll/i)).toBeTruthy()
  })

  it('shows status indicator for each feature', () => {
    render(
      <FeatureTogglePanel features={DEFAULT_FEATURE_STATE} onToggle={noopToggle} />
    )
    // All 4 features should show 'inactive' status
    const statuses = screen.getAllByText(/inactive/i)
    expect(statuses.length).toBe(4)
  })

  it('calls onToggle with the correct feature key when a button is clicked', () => {
    const onToggle = vi.fn()
    render(
      <FeatureTogglePanel features={DEFAULT_FEATURE_STATE} onToggle={onToggle} />
    )
    const eyeTrackingButton = screen.getByRole('button', { name: /eye tracking/i })
    fireEvent.click(eyeTrackingButton)
    expect(onToggle).toHaveBeenCalledWith('eyeTracking')
  })
})

describe('FeatureTogglePanel (AC10.3) — unsupported features', () => {
  beforeEach(() => {
    // Ensure no native APIs are available in test env (jsdom defaults)
    // We simulate absence by not defining them — already the case in jsdom
  })

  it('shows "Unsupported" label and disables button when feature status is unsupported', () => {
    const unsupportedFeatures: FeatureState = {
      ...DEFAULT_FEATURE_STATE,
      eyeTracking: 'unsupported',
    }
    render(
      <FeatureTogglePanel features={unsupportedFeatures} onToggle={noopToggle} />
    )
    expect(screen.getByText(/unsupported/i)).toBeTruthy()
    const eyeTrackingButton = screen.getByRole('button', { name: /eye tracking/i })
    expect((eyeTrackingButton as HTMLButtonElement).disabled).toBe(true)
  })

  it('does not disable a button when feature status is inactive', () => {
    render(
      <FeatureTogglePanel features={DEFAULT_FEATURE_STATE} onToggle={noopToggle} />
    )
    const button = screen.getByRole('button', { name: /eye tracking/i })
    expect((button as HTMLButtonElement).disabled).toBe(false)
  })
})
