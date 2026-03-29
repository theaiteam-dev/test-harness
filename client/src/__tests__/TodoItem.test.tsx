import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import { TodoItem } from '../components/TodoItem'

const todo = {
  id: 'todo-1',
  title: 'Buy groceries',
  completed: false,
  createdAt: '2026-01-01T00:00:00.000Z',
}

function renderItem(overrides = {}) {
  const props = {
    todo,
    onToggle: vi.fn(),
    onEdit: vi.fn(),
    onDelete: vi.fn(),
    ...overrides,
  }
  render(<TodoItem {...props} />)
  return props
}

describe('TodoItem - toggle', () => {
  it('should call onToggle(id) when the toggle is clicked', () => {
    const { onToggle } = renderItem()
    fireEvent.click(screen.getByRole('checkbox'))
    expect(onToggle).toHaveBeenCalledWith('todo-1')
  })
})

describe('TodoItem - inline edit', () => {
  it('should show an edit input with current title on double-click', () => {
    renderItem()
    fireEvent.dblClick(screen.getByText('Buy groceries'))
    expect(screen.getByRole('textbox')).toHaveValue('Buy groceries')
  })

  it('should call onEdit(id, newTitle) when Enter is pressed after editing', () => {
    const { onEdit } = renderItem()
    fireEvent.dblClick(screen.getByText('Buy groceries'))
    const input = screen.getByRole('textbox')
    fireEvent.change(input, { target: { value: 'Buy vegetables' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onEdit).toHaveBeenCalledWith('todo-1', 'Buy vegetables')
  })

  it('should cancel edit and restore original title on Escape', () => {
    const { onEdit } = renderItem()
    fireEvent.dblClick(screen.getByText('Buy groceries'))
    const input = screen.getByRole('textbox')
    fireEvent.change(input, { target: { value: 'Changed title' } })
    fireEvent.keyDown(input, { key: 'Escape' })
    expect(onEdit).not.toHaveBeenCalled()
    expect(screen.getByText('Buy groceries')).toBeInTheDocument()
  })

  it('should reject empty title and show validation feedback without calling onEdit', () => {
    const { onEdit } = renderItem()
    fireEvent.dblClick(screen.getByText('Buy groceries'))
    const input = screen.getByRole('textbox')
    fireEvent.change(input, { target: { value: '' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onEdit).not.toHaveBeenCalled()
    // Validation feedback is visible
    expect(screen.getByText(/title.*empty|cannot be empty|required/i)).toBeInTheDocument()
  })
})

describe('TodoItem - delete with confirmation', () => {
  it('should show confirm/cancel buttons (not window.confirm) when delete is clicked', () => {
    renderItem()
    const deleteButton = screen.getByRole('button', { name: /delete/i })
    fireEvent.click(deleteButton)
    expect(screen.getByRole('button', { name: /confirm/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument()
  })

  it('should call onDelete(id) when the confirm button is clicked', () => {
    const { onDelete } = renderItem()
    fireEvent.click(screen.getByRole('button', { name: /delete/i }))
    fireEvent.click(screen.getByRole('button', { name: /confirm/i }))
    expect(onDelete).toHaveBeenCalledWith('todo-1')
  })

  it('should dismiss confirm buttons when cancel is clicked', () => {
    const { onDelete } = renderItem()
    fireEvent.click(screen.getByRole('button', { name: /delete/i }))
    fireEvent.click(screen.getByRole('button', { name: /cancel/i }))
    expect(onDelete).not.toHaveBeenCalled()
    expect(screen.queryByRole('button', { name: /confirm/i })).not.toBeInTheDocument()
  })
})
