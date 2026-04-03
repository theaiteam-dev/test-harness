import { render, screen } from '@testing-library/react'
import { EmptyState } from '../components/EmptyState'

describe('EmptyState', () => {
  it('renders a visible message indicating no todos exist', () => {
    render(<EmptyState />)
    expect(screen.getByText(/no todos/i)).toBeInTheDocument()
  })

  it('encourages the user to add their first todo', () => {
    render(<EmptyState />)
    expect(screen.getByText(/add/i)).toBeInTheDocument()
  })

  it('has a semantic role or element conveying its purpose', () => {
    render(<EmptyState />)
    expect(screen.getByRole('status')).toBeInTheDocument()
  })
})
