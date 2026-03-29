import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import { EmptyState, ErrorBanner } from '../components/Feedback'

describe('EmptyState', () => {
  it('should render without crashing', () => {
    const { container } = render(<EmptyState />)
    expect(container.firstChild).not.toBeNull()
  })

  it('should display an empty-list message', () => {
    render(<EmptyState />)
    expect(screen.getByText(/no todos yet|nothing here|empty/i)).toBeInTheDocument()
  })
})

describe('ErrorBanner', () => {
  it('should render the provided error message', () => {
    render(<ErrorBanner message="Failed to load todos" onDismiss={vi.fn()} />)
    expect(screen.getByText('Failed to load todos')).toBeInTheDocument()
  })

  it('should render a dismiss button', () => {
    render(<ErrorBanner message="Something went wrong" onDismiss={vi.fn()} />)
    expect(screen.getByRole('button', { name: /dismiss|close|×|✕/i })).toBeInTheDocument()
  })

  it('should call onDismiss when the dismiss button is clicked', () => {
    const onDismiss = vi.fn()
    render(<ErrorBanner message="Network error" onDismiss={onDismiss} />)
    fireEvent.click(screen.getByRole('button', { name: /dismiss|close|×|✕/i }))
    expect(onDismiss).toHaveBeenCalledOnce()
  })
})
