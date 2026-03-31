import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import EyeTrackingCalibration from './EyeTrackingCalibration'

// 9 evenly-distributed calibration points (top-left to bottom-right)
const CALIBRATION_POINTS = [
  { x: 10, y: 10 }, { x: 50, y: 10 }, { x: 90, y: 10 },
  { x: 10, y: 50 }, { x: 50, y: 50 }, { x: 90, y: 50 },
  { x: 10, y: 90 }, { x: 50, y: 90 }, { x: 90, y: 90 },
]

describe('EyeTrackingCalibration — renders (AC6.1)', () => {
  it('renders a calibration screen with instructions', () => {
    render(
      <EyeTrackingCalibration
        progress={0}
        onPointClick={vi.fn()}
        onComplete={vi.fn()}
      />
    )
    // Instruction text visible
    expect(screen.getByText(/calibrat/i)).toBeTruthy()
  })

  it('shows progress indicator "0 / 9" at start', () => {
    render(
      <EyeTrackingCalibration
        progress={0}
        onPointClick={vi.fn()}
        onComplete={vi.fn()}
      />
    )
    expect(screen.getByText(/0\s*\/\s*9/)).toBeTruthy()
  })

  it('shows updated progress "5 / 9"', () => {
    render(
      <EyeTrackingCalibration
        progress={5}
        onPointClick={vi.fn()}
        onComplete={vi.fn()}
      />
    )
    expect(screen.getByText(/5\s*\/\s*9/)).toBeTruthy()
  })

  it('renders 9 calibration point buttons', () => {
    render(
      <EyeTrackingCalibration
        progress={0}
        onPointClick={vi.fn()}
        onComplete={vi.fn()}
      />
    )
    const points = screen.getAllByRole('button', { name: /calibration point/i })
    expect(points).toHaveLength(9)
  })
})

describe('EyeTrackingCalibration — interaction (AC6.1)', () => {
  it('calls onPointClick with point coordinates when a point is clicked', () => {
    const onPointClick = vi.fn()
    render(
      <EyeTrackingCalibration
        progress={0}
        points={CALIBRATION_POINTS}
        onPointClick={onPointClick}
        onComplete={vi.fn()}
      />
    )
    const buttons = screen.getAllByRole('button', { name: /calibration point/i })
    fireEvent.click(buttons[0])
    expect(onPointClick).toHaveBeenCalledWith(expect.any(Number), expect.any(Number))
  })

  it('calls onComplete when progress reaches 9', () => {
    const onComplete = vi.fn()
    render(
      <EyeTrackingCalibration
        progress={9}
        onPointClick={vi.fn()}
        onComplete={onComplete}
      />
    )
    // onComplete called on mount/update when progress === 9
    expect(onComplete).toHaveBeenCalled()
  })

  it('does NOT call onComplete when progress is below 9', () => {
    const onComplete = vi.fn()
    render(
      <EyeTrackingCalibration
        progress={8}
        onPointClick={vi.fn()}
        onComplete={onComplete}
      />
    )
    expect(onComplete).not.toHaveBeenCalled()
  })
})

describe('EyeTrackingCalibration — active point (AC6.1)', () => {
  it('highlights the next unclicked point as "active"', () => {
    render(
      <EyeTrackingCalibration
        progress={3}
        onPointClick={vi.fn()}
        onComplete={vi.fn()}
      />
    )
    // The 4th point (index 3) should be the active one
    const activeButton = screen.getByRole('button', { name: /active calibration point/i })
    expect(activeButton).toBeTruthy()
  })

  it('shows no active point when all 9 are completed', () => {
    render(
      <EyeTrackingCalibration
        progress={9}
        onPointClick={vi.fn()}
        onComplete={vi.fn()}
      />
    )
    const activeButtons = screen.queryAllByRole('button', { name: /active calibration point/i })
    expect(activeButtons).toHaveLength(0)
  })
})

describe('EyeTrackingCalibration — HUD styling (AC6.1)', () => {
  it('shows "CALIBRATING" text in the UI', () => {
    render(
      <EyeTrackingCalibration
        progress={2}
        onPointClick={vi.fn()}
        onComplete={vi.fn()}
      />
    )
    expect(screen.getByText(/calibrating/i)).toBeTruthy()
  })
})
