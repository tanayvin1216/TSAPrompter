import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import ScriptEditor from './ScriptEditor'

const noopLaunch = vi.fn()
const noopChange = vi.fn()

describe('ScriptEditor (AC2.1)', () => {
  it('renders a textarea', () => {
    render(<ScriptEditor script="" onChange={noopChange} onLaunch={noopLaunch} />)
    expect(screen.getByRole('textbox')).toBeTruthy()
  })

  it('renders a LAUNCH button', () => {
    render(<ScriptEditor script="" onChange={noopChange} onLaunch={noopLaunch} />)
    expect(screen.getByRole('button', { name: /launch/i })).toBeTruthy()
  })

  it('shows placeholder text in textarea', () => {
    render(<ScriptEditor script="" onChange={noopChange} onLaunch={noopLaunch} />)
    const textarea = screen.getByRole('textbox')
    expect(textarea.getAttribute('placeholder')).toBeTruthy()
    expect(textarea.getAttribute('placeholder')).toMatch(/paste|script/i)
  })
})

describe('ScriptEditor (AC2.2)', () => {
  it('calls onLaunch when LAUNCH is clicked with content', () => {
    const onLaunch = vi.fn()
    render(<ScriptEditor script="My script content" onChange={noopChange} onLaunch={onLaunch} />)
    fireEvent.click(screen.getByRole('button', { name: /launch/i }))
    expect(onLaunch).toHaveBeenCalledOnce()
  })
})

describe('ScriptEditor (AC2.4)', () => {
  it('LAUNCH button is disabled when script is empty', () => {
    render(<ScriptEditor script="" onChange={noopChange} onLaunch={noopLaunch} />)
    const button = screen.getByRole('button', { name: /launch/i }) as HTMLButtonElement
    expect(button.disabled).toBe(true)
  })

  it('LAUNCH button is disabled when script is whitespace only', () => {
    render(<ScriptEditor script="   " onChange={noopChange} onLaunch={noopLaunch} />)
    const button = screen.getByRole('button', { name: /launch/i }) as HTMLButtonElement
    expect(button.disabled).toBe(true)
  })

  it('LAUNCH button is enabled when script has content', () => {
    render(<ScriptEditor script="Some content" onChange={noopChange} onLaunch={noopLaunch} />)
    const button = screen.getByRole('button', { name: /launch/i }) as HTMLButtonElement
    expect(button.disabled).toBe(false)
  })
})

describe('ScriptEditor — onChange', () => {
  it('calls onChange when user types in textarea', () => {
    const onChange = vi.fn()
    render(<ScriptEditor script="" onChange={onChange} onLaunch={noopLaunch} />)
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Hello' } })
    expect(onChange).toHaveBeenCalledWith('Hello')
  })
})
