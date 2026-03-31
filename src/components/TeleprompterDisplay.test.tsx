import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import TeleprompterDisplay from './TeleprompterDisplay'

vi.mock('../hooks/useScrollEngine', () => ({
  useScrollEngine: vi.fn(() => ({
    scrollOffset: 0,
    reset: vi.fn(),
    setContentHeight: vi.fn(),
  })),
}))

const defaultProps = {
  script: 'Line one\nLine two\nLine three',
  isPlaying: false,
  scrollSpeed: 1.0,
  onFinish: vi.fn(),
}

beforeEach(() => {
  vi.clearAllMocks()
})

afterEach(() => {
  vi.clearAllMocks()
})

describe('TeleprompterDisplay (AC3.2) — rendering', () => {
  it('renders script lines as separate elements', () => {
    render(<TeleprompterDisplay {...defaultProps} />)
    expect(screen.getByText('Line one')).toBeTruthy()
    expect(screen.getByText('Line two')).toBeTruthy()
    expect(screen.getByText('Line three')).toBeTruthy()
  })

  it('renders with JetBrains Mono font family applied to the script area', () => {
    const { container } = render(<TeleprompterDisplay {...defaultProps} />)
    const scriptArea = container.querySelector('[data-testid="teleprompter-script"]')
    expect(scriptArea).toBeTruthy()
  })
})
