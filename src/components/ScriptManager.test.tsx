import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import ScriptManager from './ScriptManager'
import type { SavedScript } from '../types'

const makeSavedScript = (overrides: Partial<SavedScript> = {}): SavedScript => ({
  id: 'id-1',
  name: 'Test Script',
  content: 'Hello world',
  savedAt: '2025-01-01T10:00:00Z',
  ...overrides,
})

describe('ScriptManager', () => {
  const defaultProps = {
    scripts: [] as SavedScript[],
    currentScript: '',
    onSave: vi.fn(),
    onLoad: vi.fn(),
    onDelete: vi.fn(),
    onExport: vi.fn(),
  }

  it('renders a SAVE button', () => {
    render(<ScriptManager {...defaultProps} />)
    expect(screen.getByRole('button', { name: /save/i })).toBeInTheDocument()
  })

  it('renders an EXPORT button', () => {
    render(<ScriptManager {...defaultProps} />)
    expect(screen.getByRole('button', { name: /export/i })).toBeInTheDocument()
  })

  it('shows saved scripts in a list (AC5.2)', () => {
    const scripts = [
      makeSavedScript({ id: '1', name: 'Intro', savedAt: '2025-03-01T09:00:00Z' }),
      makeSavedScript({ id: '2', name: 'Outro', savedAt: '2025-03-02T09:00:00Z' }),
    ]
    render(<ScriptManager {...defaultProps} scripts={scripts} />)
    expect(screen.getByText('Intro')).toBeInTheDocument()
    expect(screen.getByText('Outro')).toBeInTheDocument()
  })

  it('shows timestamps for saved scripts (AC5.2)', () => {
    const scripts = [makeSavedScript({ savedAt: '2025-03-01T09:00:00Z' })]
    render(<ScriptManager {...defaultProps} scripts={scripts} />)
    // Timestamp should appear somewhere in the rendered output
    expect(screen.getByText(/2025/)).toBeInTheDocument()
  })

  it('calls onLoad when a script entry is clicked (AC5.2)', () => {
    const onLoad = vi.fn()
    const scripts = [makeSavedScript({ id: 'abc' })]
    render(<ScriptManager {...defaultProps} scripts={scripts} onLoad={onLoad} />)
    fireEvent.click(screen.getByText('Test Script'))
    expect(onLoad).toHaveBeenCalledWith('abc')
  })

  it('calls onDelete when delete button is clicked (AC5.4)', () => {
    const onDelete = vi.fn()
    const scripts = [makeSavedScript({ id: 'abc' })]
    render(<ScriptManager {...defaultProps} scripts={scripts} onDelete={onDelete} />)
    fireEvent.click(screen.getByRole('button', { name: /delete test script/i }))
    expect(onDelete).toHaveBeenCalledWith('abc')
  })

  it('calls onSave with a name when SAVE is clicked and name is provided (AC5.1)', () => {
    const onSave = vi.fn()
    render(<ScriptManager {...defaultProps} onSave={onSave} />)
    const nameInput = screen.getByPlaceholderText(/script name/i)
    fireEvent.change(nameInput, { target: { value: 'My New Script' } })
    fireEvent.click(screen.getByRole('button', { name: /save/i }))
    expect(onSave).toHaveBeenCalledWith('My New Script')
  })

  it('does not call onSave when name is empty', () => {
    const onSave = vi.fn()
    render(<ScriptManager {...defaultProps} onSave={onSave} />)
    fireEvent.click(screen.getByRole('button', { name: /save/i }))
    expect(onSave).not.toHaveBeenCalled()
  })

  it('calls onExport when EXPORT is clicked (AC5.3)', () => {
    const onExport = vi.fn()
    render(<ScriptManager {...defaultProps} onExport={onExport} />)
    fireEvent.click(screen.getByRole('button', { name: /export/i }))
    expect(onExport).toHaveBeenCalledTimes(1)
  })

  it('shows empty state message when no scripts are saved', () => {
    render(<ScriptManager {...defaultProps} scripts={[]} />)
    expect(screen.getByText(/no saved scripts/i)).toBeInTheDocument()
  })
})
