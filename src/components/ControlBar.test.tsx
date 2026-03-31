import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import ControlBar from './ControlBar'

describe('ControlBar', () => {
  const defaultProps = {
    speed: 1.0,
    fontSize: 32,
    onSpeedUp: vi.fn(),
    onSpeedDown: vi.fn(),
    onFontIncrease: vi.fn(),
    onFontDecrease: vi.fn(),
  }

  it('renders the current speed value', () => {
    render(<ControlBar {...defaultProps} />)
    expect(screen.getByText('1.00x')).toBeInTheDocument()
  })

  it('renders the current font size', () => {
    render(<ControlBar {...defaultProps} />)
    expect(screen.getByText('32px')).toBeInTheDocument()
  })

  it('calls onSpeedUp when speed increase button is clicked', () => {
    const onSpeedUp = vi.fn()
    render(<ControlBar {...defaultProps} onSpeedUp={onSpeedUp} />)
    fireEvent.click(screen.getByRole('button', { name: /increase speed/i }))
    expect(onSpeedUp).toHaveBeenCalledTimes(1)
  })

  it('calls onSpeedDown when speed decrease button is clicked', () => {
    const onSpeedDown = vi.fn()
    render(<ControlBar {...defaultProps} onSpeedDown={onSpeedDown} />)
    fireEvent.click(screen.getByRole('button', { name: /decrease speed/i }))
    expect(onSpeedDown).toHaveBeenCalledTimes(1)
  })

  it('calls onFontIncrease when font size increase button is clicked', () => {
    const onFontIncrease = vi.fn()
    render(<ControlBar {...defaultProps} onFontIncrease={onFontIncrease} />)
    fireEvent.click(screen.getByRole('button', { name: /increase font/i }))
    expect(onFontIncrease).toHaveBeenCalledTimes(1)
  })

  it('calls onFontDecrease when font size decrease button is clicked', () => {
    const onFontDecrease = vi.fn()
    render(<ControlBar {...defaultProps} onFontDecrease={onFontDecrease} />)
    fireEvent.click(screen.getByRole('button', { name: /decrease font/i }))
    expect(onFontDecrease).toHaveBeenCalledTimes(1)
  })

  it('displays updated speed when prop changes', () => {
    const { rerender } = render(<ControlBar {...defaultProps} speed={2.5} />)
    expect(screen.getByText('2.50x')).toBeInTheDocument()
    rerender(<ControlBar {...defaultProps} speed={0.75} />)
    expect(screen.getByText('0.75x')).toBeInTheDocument()
  })

  it('displays updated font size when prop changes', () => {
    const { rerender } = render(<ControlBar {...defaultProps} fontSize={48} />)
    expect(screen.getByText('48px')).toBeInTheDocument()
    rerender(<ControlBar {...defaultProps} fontSize={16} />)
    expect(screen.getByText('16px')).toBeInTheDocument()
  })
})
