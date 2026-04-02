import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TodoItem } from '../components/TodoItem'
import type { Todo } from '../types'

const baseTodo: Todo = {
  id: 'todo-1',
  title: 'Buy milk',
  completed: false,
  createdAt: '2026-04-02T00:00:00.000Z',
}

const completedTodo: Todo = {
  ...baseTodo,
  completed: true,
}

function renderTodoItem(todo: Todo, overrides: Partial<{
  onToggle: (id: string) => Promise<void>
  onEdit: (id: string, title: string) => Promise<void>
  onDelete: (id: string) => Promise<void>
}> = {}) {
  const onToggle = overrides.onToggle ?? vi.fn().mockResolvedValue(undefined)
  const onEdit = overrides.onEdit ?? vi.fn().mockResolvedValue(undefined)
  const onDelete = overrides.onDelete ?? vi.fn().mockResolvedValue(undefined)
  render(<TodoItem todo={todo} onToggle={onToggle} onEdit={onEdit} onDelete={onDelete} />)
  return { onToggle, onEdit, onDelete }
}

describe('TodoItem', () => {
  describe('AC1: renders title and checkbox reflecting completed state', () => {
    it('renders the todo title', () => {
      renderTodoItem(baseTodo)
      expect(screen.getByText('Buy milk')).toBeInTheDocument()
    })

    it('renders an unchecked checkbox for an incomplete todo', () => {
      renderTodoItem(baseTodo)
      expect(screen.getByRole('checkbox', { name: /buy milk/i })).not.toBeChecked()
    })

    it('renders a checked checkbox for a completed todo', () => {
      renderTodoItem(completedTodo)
      expect(screen.getByRole('checkbox', { name: /buy milk/i })).toBeChecked()
    })
  })

  describe('AC2: clicking checkbox calls onToggle with todo id', () => {
    it('calls onToggle with the todo id when checkbox is clicked', async () => {
      const onToggle = vi.fn().mockResolvedValue(undefined)
      renderTodoItem(baseTodo, { onToggle })

      await userEvent.click(screen.getByRole('checkbox', { name: /buy milk/i }))

      expect(onToggle).toHaveBeenCalledOnce()
      expect(onToggle).toHaveBeenCalledWith('todo-1')
    })
  })

  describe('AC3 & AC10: entering inline edit mode via double-click and keyboard', () => {
    it('enters edit mode on double-click of the title', async () => {
      renderTodoItem(baseTodo)

      await userEvent.dblClick(screen.getByText('Buy milk'))

      expect(screen.getByRole('textbox')).toBeInTheDocument()
      expect(screen.getByRole('textbox')).toHaveValue('Buy milk')
    })

    it('enters edit mode when Enter is pressed on the title', async () => {
      renderTodoItem(baseTodo)
      screen.getByText('Buy milk').focus()

      await userEvent.keyboard('{Enter}')

      expect(screen.getByRole('textbox')).toHaveValue('Buy milk')
    })

    it('enters edit mode when F2 is pressed on the title', async () => {
      renderTodoItem(baseTodo)
      screen.getByText('Buy milk').focus()

      await userEvent.keyboard('{F2}')

      expect(screen.getByRole('textbox')).toHaveValue('Buy milk')
    })
  })

  describe('AC4: pressing Enter in edit mode saves and exits', () => {
    it('calls onEdit with the todo id and new trimmed title when Enter pressed', async () => {
      const onEdit = vi.fn().mockResolvedValue(undefined)
      renderTodoItem(baseTodo, { onEdit })

      await userEvent.dblClick(screen.getByText('Buy milk'))
      const input = screen.getByRole('textbox')
      await userEvent.clear(input)
      await userEvent.type(input, '  Drink water  ')
      await userEvent.keyboard('{Enter}')

      expect(onEdit).toHaveBeenCalledOnce()
      expect(onEdit).toHaveBeenCalledWith('todo-1', 'Drink water')
    })

    it('exits edit mode after saving', async () => {
      renderTodoItem(baseTodo)

      await userEvent.dblClick(screen.getByText('Buy milk'))
      await userEvent.keyboard('{Enter}')

      expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    })
  })

  describe('AC5: pressing Escape discards changes and exits edit mode', () => {
    it('does not call onEdit when Escape is pressed', async () => {
      const onEdit = vi.fn().mockResolvedValue(undefined)
      renderTodoItem(baseTodo, { onEdit })

      await userEvent.dblClick(screen.getByText('Buy milk'))
      const input = screen.getByRole('textbox')
      await userEvent.clear(input)
      await userEvent.type(input, 'Something else')
      await userEvent.keyboard('{Escape}')

      expect(onEdit).not.toHaveBeenCalled()
    })

    it('exits edit mode when Escape is pressed', async () => {
      renderTodoItem(baseTodo)

      await userEvent.dblClick(screen.getByText('Buy milk'))
      await userEvent.keyboard('{Escape}')

      expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    })

    it('restores original title after cancelling', async () => {
      renderTodoItem(baseTodo)

      await userEvent.dblClick(screen.getByText('Buy milk'))
      const input = screen.getByRole('textbox')
      await userEvent.clear(input)
      await userEvent.type(input, 'Changed title')
      await userEvent.keyboard('{Escape}')

      expect(screen.getByText('Buy milk')).toBeInTheDocument()
    })
  })

  describe('AC6: submitting empty title shows validation error and does not call onEdit', () => {
    it('does not call onEdit when title is empty', async () => {
      const onEdit = vi.fn().mockResolvedValue(undefined)
      renderTodoItem(baseTodo, { onEdit })

      await userEvent.dblClick(screen.getByText('Buy milk'))
      const input = screen.getByRole('textbox')
      await userEvent.clear(input)
      await userEvent.keyboard('{Enter}')

      expect(onEdit).not.toHaveBeenCalled()
    })

    it('shows a validation error when title is empty', async () => {
      renderTodoItem(baseTodo)

      await userEvent.dblClick(screen.getByText('Buy milk'))
      const input = screen.getByRole('textbox')
      await userEvent.clear(input)
      await userEvent.keyboard('{Enter}')

      expect(screen.getByRole('alert')).toBeInTheDocument()
    })

    it('does not call onEdit when title is whitespace-only', async () => {
      const onEdit = vi.fn().mockResolvedValue(undefined)
      renderTodoItem(baseTodo, { onEdit })

      await userEvent.dblClick(screen.getByText('Buy milk'))
      const input = screen.getByRole('textbox')
      await userEvent.clear(input)
      await userEvent.type(input, '   ')
      await userEvent.keyboard('{Enter}')

      expect(onEdit).not.toHaveBeenCalled()
    })
  })

  describe('AC7: delete button shows confirmation before calling onDelete', () => {
    it('does not call onDelete immediately when delete button is clicked', async () => {
      const onDelete = vi.fn().mockResolvedValue(undefined)
      renderTodoItem(baseTodo, { onDelete })

      await userEvent.click(screen.getByRole('button', { name: /delete/i }))

      expect(onDelete).not.toHaveBeenCalled()
    })

    it('shows a confirmation prompt after clicking delete', async () => {
      renderTodoItem(baseTodo)

      await userEvent.click(screen.getByRole('button', { name: /delete/i }))

      expect(screen.getByRole('button', { name: /confirm/i })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument()
    })

    it('calls onDelete with the todo id after confirming', async () => {
      const onDelete = vi.fn().mockResolvedValue(undefined)
      renderTodoItem(baseTodo, { onDelete })

      await userEvent.click(screen.getByRole('button', { name: /delete/i }))
      await userEvent.click(screen.getByRole('button', { name: /confirm/i }))

      expect(onDelete).toHaveBeenCalledOnce()
      expect(onDelete).toHaveBeenCalledWith('todo-1')
    })

    it('does not call onDelete when cancel is clicked', async () => {
      const onDelete = vi.fn().mockResolvedValue(undefined)
      renderTodoItem(baseTodo, { onDelete })

      await userEvent.click(screen.getByRole('button', { name: /delete/i }))
      await userEvent.click(screen.getByRole('button', { name: /cancel/i }))

      expect(onDelete).not.toHaveBeenCalled()
    })

    it('dismisses the confirmation prompt after cancelling', async () => {
      renderTodoItem(baseTodo)

      await userEvent.click(screen.getByRole('button', { name: /delete/i }))
      await userEvent.click(screen.getByRole('button', { name: /cancel/i }))

      expect(screen.queryByRole('button', { name: /confirm/i })).not.toBeInTheDocument()
    })
  })

  describe('AC8: checkbox has accessible label containing the todo title', () => {
    it('checkbox label contains the todo title', () => {
      renderTodoItem(baseTodo)
      expect(screen.getByRole('checkbox', { name: /buy milk/i })).toBeInTheDocument()
    })
  })

  describe('AC9: completed todos have strikethrough on the title', () => {
    it('marks the title as completed via data attribute for a completed todo', () => {
      renderTodoItem(completedTodo)
      const title = screen.getByText('Buy milk')
      expect(title).toHaveAttribute('data-completed', 'true')
    })

    it('does not mark the title as completed for an incomplete todo', () => {
      renderTodoItem(baseTodo)
      const title = screen.getByText('Buy milk')
      expect(title).not.toHaveAttribute('data-completed', 'true')
    })
  })
})
