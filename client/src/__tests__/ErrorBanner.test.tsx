import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ErrorBanner } from '../components/ErrorBanner'

describe('ErrorBanner', () => {
  it('renders the error message when error prop is provided', () => {
    render(<ErrorBanner error="Something went wrong" onDismiss={() => {}} />)
    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong')
  })

  it('uses role=alert for screen reader accessibility', () => {
    render(<ErrorBanner error="Network error" onDismiss={() => {}} />)
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })

  it('calls onDismiss when dismiss button is clicked', async () => {
    const onDismiss = vi.fn()
    render(<ErrorBanner error="An error occurred" onDismiss={onDismiss} />)
    await userEvent.click(screen.getByRole('button', { name: /dismiss/i }))
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })

  it('renders nothing when error is null', () => {
    const { container } = render(<ErrorBanner error={null} onDismiss={() => {}} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('renders nothing when error is an empty string', () => {
    const { container } = render(<ErrorBanner error="" onDismiss={() => {}} />)
    expect(container).toBeEmptyDOMElement()
  })
})
