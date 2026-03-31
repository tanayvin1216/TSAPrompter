import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import PrivacyNotice from './PrivacyNotice'

describe('PrivacyNotice (AC10.1)', () => {
  it('renders the required privacy notice copy', () => {
    render(<PrivacyNotice />)
    expect(
      screen.getByText(/All processing happens locally in your browser/i)
    ).toBeTruthy()
  })

  it('renders the "No data is sent to any server" part', () => {
    render(<PrivacyNotice />)
    expect(
      screen.getByText(/No data is sent to any server/i)
    ).toBeTruthy()
  })

  it('renders as a persistent visible element (not hidden)', () => {
    const { container } = render(<PrivacyNotice />)
    const footer = container.firstChild as HTMLElement
    expect(footer).toBeTruthy()
    // Should not be aria-hidden (privacy notice should be accessible)
    expect(footer.getAttribute('aria-hidden')).toBeNull()
  })
})
