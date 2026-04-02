import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { ErrorBanner } from '../components/ErrorBanner'

describe('ErrorBanner', () => {
  it('renders the error message text when provided', () => {
    render(<ErrorBanner message="Failed to fetch todos: 500" onDismiss={vi.fn()} />)
    expect(screen.getByText('Failed to fetch todos: 500')).toBeInTheDocument()
  })

  it('renders nothing when message is null', () => {
    const { container } = render(<ErrorBanner message={null} onDismiss={vi.fn()} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('uses role="alert" so screen readers announce errors immediately', () => {
    render(<ErrorBanner message="Something went wrong" onDismiss={vi.fn()} />)
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })

  it('calls onDismiss when dismiss button is clicked', () => {
    const onDismiss = vi.fn()
    render(<ErrorBanner message="An error occurred" onDismiss={onDismiss} />)
    fireEvent.click(screen.getByRole('button', { name: /dismiss/i }))
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })

  it('does not render the alert when message is an empty string', () => {
    const { container } = render(<ErrorBanner message="" onDismiss={vi.fn()} />)
    expect(container).toBeEmptyDOMElement()
  })
})
