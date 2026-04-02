import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { EmptyState } from '../components/EmptyState'

describe('EmptyState', () => {
  it('renders a message indicating there are no todos', () => {
    render(<EmptyState />)
    expect(screen.getByText(/no todos/i)).toBeInTheDocument()
  })

  it('uses a semantic heading or paragraph element for the message', () => {
    render(<EmptyState />)
    const heading = screen.queryByRole('heading')
    const paragraph = screen.queryByRole('paragraph')
    expect(heading ?? paragraph).not.toBeNull()
  })

  it('renders a container element without crashing', () => {
    const { container } = render(<EmptyState />)
    expect(container.firstChild).not.toBeNull()
  })
})
