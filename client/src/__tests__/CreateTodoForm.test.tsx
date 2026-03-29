import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import { CreateTodoForm } from '../components/CreateTodoForm'

function renderForm(onSubmit = vi.fn()) {
  render(<CreateTodoForm onSubmit={onSubmit} />)
  return { onSubmit }
}

describe('CreateTodoForm', () => {
  it('should render a text input and a submit button', () => {
    renderForm()
    expect(screen.getByRole('textbox')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /add|submit|create/i })).toBeInTheDocument()
  })

  it('should call onSubmit with the trimmed title on valid submission', async () => {
    const { onSubmit } = renderForm()
    onSubmit.mockResolvedValue(undefined)

    fireEvent.change(screen.getByRole('textbox'), { target: { value: '  Walk the dog  ' } })
    fireEvent.submit(screen.getByRole('button', { name: /add|submit|create/i }).closest('form')!)

    expect(onSubmit).toHaveBeenCalledWith('Walk the dog')
  })

  it('should show a validation error and not call onSubmit when title is empty', () => {
    const { onSubmit } = renderForm()

    fireEvent.change(screen.getByRole('textbox'), { target: { value: '   ' } })
    fireEvent.submit(screen.getByRole('button', { name: /add|submit|create/i }).closest('form')!)

    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByText(/title.*required|required|cannot be empty/i)).toBeInTheDocument()
  })

  it('should clear the validation error when the user starts typing', () => {
    renderForm()

    // Trigger validation error
    fireEvent.submit(screen.getByRole('button', { name: /add|submit|create/i }).closest('form')!)
    expect(screen.getByText(/title.*required|required|cannot be empty/i)).toBeInTheDocument()

    // Start typing — error should clear
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'a' } })
    expect(screen.queryByText(/title.*required|required|cannot be empty/i)).not.toBeInTheDocument()
  })

  it('should clear the input after successful submission', async () => {
    const { onSubmit } = renderForm()
    onSubmit.mockResolvedValue(undefined)

    const input = screen.getByRole('textbox')
    fireEvent.change(input, { target: { value: 'New task' } })
    fireEvent.submit(input.closest('form')!)

    // Input should be cleared after submit
    expect(input).toHaveValue('')
  })
})
