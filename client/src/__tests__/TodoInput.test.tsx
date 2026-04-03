import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TodoInput } from '../components/TodoInput'

describe('TodoInput', () => {
  it('renders a text input with an accessible label and a submit button', () => {
    render(<TodoInput onSubmit={vi.fn()} />)
    expect(screen.getByRole('textbox', { name: /todo title|add todo|title/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /add|submit/i })).toBeInTheDocument()
  })

  it('calls onSubmit with trimmed title when form is submitted with valid input', async () => {
    const onSubmit = vi.fn()
    render(<TodoInput onSubmit={onSubmit} />)

    await userEvent.type(screen.getByRole('textbox', { name: /todo title|add todo|title/i }), '  Buy milk  ')
    await userEvent.click(screen.getByRole('button', { name: /add|submit/i }))

    expect(onSubmit).toHaveBeenCalledWith('Buy milk')
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it('shows a role=alert error and does NOT call onSubmit when input is empty', async () => {
    const onSubmit = vi.fn()
    render(<TodoInput onSubmit={onSubmit} />)

    await userEvent.click(screen.getByRole('button', { name: /add|submit/i }))

    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('shows a role=alert error and does NOT call onSubmit when input is whitespace-only', async () => {
    const onSubmit = vi.fn()
    render(<TodoInput onSubmit={onSubmit} />)

    await userEvent.type(screen.getByRole('textbox', { name: /todo title|add todo|title/i }), '   ')
    await userEvent.click(screen.getByRole('button', { name: /add|submit/i }))

    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('clears the input field after successful submission', async () => {
    render(<TodoInput onSubmit={vi.fn()} />)
    const input = screen.getByRole('textbox', { name: /todo title|add todo|title/i })

    await userEvent.type(input, 'Walk the dog')
    await userEvent.click(screen.getByRole('button', { name: /add|submit/i }))

    expect(input).toHaveValue('')
  })

  it('submits the form when Enter key is pressed', async () => {
    const onSubmit = vi.fn()
    render(<TodoInput onSubmit={onSubmit} />)

    await userEvent.type(screen.getByRole('textbox', { name: /todo title|add todo|title/i }), 'Read a book{enter}')

    expect(onSubmit).toHaveBeenCalledWith('Read a book')
  })
})
