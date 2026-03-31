import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import App from './App'

describe('App HUD shell', () => {
  it('renders the VisionFlowStudio brand name', () => {
    render(<App />)
    expect(screen.getByText('VisionFlowStudio')).toBeTruthy()
  })

  it('renders the HUD shell container with hud-shell class', () => {
    const { container } = render(<App />)
    const shell = container.querySelector('.hud-shell')
    expect(shell).toBeTruthy()
  })

  it('renders the scan line overlay element', () => {
    const { container } = render(<App />)
    const overlay = container.querySelector('.scan-lines')
    expect(overlay).toBeTruthy()
  })

  it('renders the privacy notice text', () => {
    render(<App />)
    expect(
      screen.getByText(/all processing happens locally/i)
    ).toBeTruthy()
  })
})
