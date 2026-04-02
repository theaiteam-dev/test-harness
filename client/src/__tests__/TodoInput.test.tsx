import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TodoInput } from '../components/TodoInput'

describe('TodoInput', () => {
  it('renders a text input with accessible label and submit button', () => {
    render(<TodoInput onSubmit={vi.fn().mockResolvedValue(undefined)} />)

    expect(screen.getByRole('textbox', { name: /todo title/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /add/i })).toBeInTheDocument()
  })

  it('calls onSubmit with trimmed title on form submission', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(<TodoInput onSubmit={onSubmit} />)

    await userEvent.type(screen.getByRole('textbox', { name: /todo title/i }), '  Buy milk  ')
    await userEvent.click(screen.getByRole('button', { name: /add/i }))

    expect(onSubmit).toHaveBeenCalledOnce()
    expect(onSubmit).toHaveBeenCalledWith('Buy milk')
  })

  it('clears input after successful submission', async () => {
    render(<TodoInput onSubmit={vi.fn().mockResolvedValue(undefined)} />)
    const input = screen.getByRole('textbox', { name: /todo title/i })

    await userEvent.type(input, 'Buy milk')
    await userEvent.click(screen.getByRole('button', { name: /add/i }))

    expect(input).toHaveValue('')
  })

  it('shows validation error and does not call onSubmit when submitting empty input', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(<TodoInput onSubmit={onSubmit} />)

    await userEvent.click(screen.getByRole('button', { name: /add/i }))

    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent(/title is required/i)
  })

  it('shows validation error and does not call onSubmit for whitespace-only input', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(<TodoInput onSubmit={onSubmit} />)

    await userEvent.type(screen.getByRole('textbox', { name: /todo title/i }), '   ')
    await userEvent.click(screen.getByRole('button', { name: /add/i }))

    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })

  it('associates validation error with input via aria-describedby', async () => {
    render(<TodoInput onSubmit={vi.fn().mockResolvedValue(undefined)} />)

    await userEvent.click(screen.getByRole('button', { name: /add/i }))

    const input = screen.getByRole('textbox', { name: /todo title/i })
    const errorId = input.getAttribute('aria-describedby')
    expect(errorId).toBeTruthy()
    expect(document.getElementById(errorId!)).toHaveTextContent(/title is required/i)
  })
})
