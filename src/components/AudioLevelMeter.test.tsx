import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import AudioLevelMeter from './AudioLevelMeter'

describe('AudioLevelMeter (AC9.3)', () => {
  it('renders without crashing', () => {
    const { container } = render(
      <AudioLevelMeter volumeLevel={0} isActive={false} />
    )
    expect(container.firstChild).toBeTruthy()
  })

  it('renders 8 bar segments', () => {
    const { container } = render(
      <AudioLevelMeter volumeLevel={0} isActive={false} />
    )
    const bars = container.querySelectorAll('[data-bar-segment]')
    expect(bars).toHaveLength(8)
  })

  it('shows inactive state when isActive=false', () => {
    render(<AudioLevelMeter volumeLevel={0} isActive={false} />)
    // Should show some indicator of inactive state
    expect(screen.getByText(/mic/i)).toBeTruthy()
  })

  it('lights up more bars with higher volumeLevel', () => {
    const { container: lowContainer } = render(
      <AudioLevelMeter volumeLevel={0.1} isActive={true} />
    )
    const { container: highContainer } = render(
      <AudioLevelMeter volumeLevel={0.9} isActive={true} />
    )

    // Count lit (amber) bars — lit bars have amber background
    function countLitBars(container: HTMLElement): number {
      const bars = container.querySelectorAll('[data-bar-segment]')
      let count = 0
      bars.forEach(bar => {
        const style = (bar as HTMLElement).style.backgroundColor
        if (style && style !== 'transparent' && style !== 'rgb(26, 26, 46)' && style !== '') {
          count++
        }
      })
      return count
    }

    const lowLit = countLitBars(lowContainer)
    const highLit = countLitBars(highContainer)
    expect(highLit).toBeGreaterThan(lowLit)
  })

  it('shows readout with volume percentage', () => {
    render(<AudioLevelMeter volumeLevel={0.5} isActive={true} />)
    // Should show some numeric readout
    expect(screen.getByText(/50/)).toBeTruthy()
  })
})
