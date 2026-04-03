import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TodoItem } from '../components/TodoItem'
import type { Todo } from '../api/todos'

const activeTodo: Todo = {
  id: 'todo-1',
  title: 'Buy groceries',
  completed: false,
  createdAt: '2026-04-03T00:00:00.000Z',
}

const completedTodo: Todo = {
  id: 'todo-2',
  title: 'Walk the dog',
  completed: true,
  createdAt: '2026-04-03T00:00:00.000Z',
}

function setup(todo: Todo = activeTodo, overrides = {}) {
  const props = {
    todo,
    onToggle: vi.fn(),
    onEdit: vi.fn(),
    onDelete: vi.fn(),
    ...overrides,
  }
  const user = userEvent.setup()
  const result = render(<TodoItem {...props} />)
  return { user, props, ...result }
}

// AC1: renders title and checkbox reflecting completed state
describe('TodoItem rendering', () => {
  it('renders the todo title and an unchecked checkbox for an active todo', () => {
    setup(activeTodo)
    expect(screen.getByRole('checkbox', { name: /Buy groceries/i })).not.toBeChecked()
    expect(screen.getByText('Buy groceries')).toBeInTheDocument()
  })

  it('renders a checked checkbox for a completed todo', () => {
    setup(completedTodo)
    expect(screen.getByRole('checkbox', { name: /Walk the dog/i })).toBeChecked()
  })

  // AC8: delete button visible
  it('renders a delete button', () => {
    setup(activeTodo)
    expect(screen.getByRole('button', { name: /delete/i })).toBeInTheDocument()
  })
})

// AC2: clicking checkbox calls onToggle with id and new completed value
describe('checkbox toggle', () => {
  it('calls onToggle with todo id and true when unchecked checkbox is clicked', async () => {
    const { user, props } = setup(activeTodo)
    await user.click(screen.getByRole('checkbox', { name: /Buy groceries/i }))
    expect(props.onToggle).toHaveBeenCalledWith('todo-1', true)
  })

  it('calls onToggle with todo id and false when checked checkbox is clicked', async () => {
    const { user, props } = setup(completedTodo)
    await user.click(screen.getByRole('checkbox', { name: /Walk the dog/i }))
    expect(props.onToggle).toHaveBeenCalledWith('todo-2', false)
  })
})

// AC3: checkbox has accessible label containing todo title
describe('accessibility', () => {
  it('checkbox has accessible label containing the todo title', () => {
    setup(activeTodo)
    const checkbox = screen.getByRole('checkbox', { name: /Buy groceries/i })
    expect(checkbox).toBeInTheDocument()
  })
})

// AC4 & AC5: inline edit mode — double-click and keyboard trigger
describe('inline edit mode', () => {
  it('enters edit mode on double-click with title pre-filled in input', async () => {
    const { user } = setup(activeTodo)
    await user.dblClick(screen.getByText('Buy groceries'))
    const input = screen.getByRole('textbox')
    expect(input).toBeInTheDocument()
    expect(input).toHaveValue('Buy groceries')
  })

  it('enters edit mode when Enter key is pressed on the todo item', async () => {
    const { user } = setup(activeTodo)
    const titleEl = screen.getByText('Buy groceries')
    titleEl.focus()
    await user.keyboard('{Enter}')
    const input = screen.getByRole('textbox')
    expect(input).toBeInTheDocument()
    expect(input).toHaveValue('Buy groceries')
  })

  it('enters edit mode when F2 key is pressed on the todo item', async () => {
    const { user } = setup(activeTodo)
    const titleEl = screen.getByText('Buy groceries')
    titleEl.focus()
    await user.keyboard('{F2}')
    const input = screen.getByRole('textbox')
    expect(input).toBeInTheDocument()
    expect(input).toHaveValue('Buy groceries')
  })
})

// AC6: pressing Enter in edit input calls onEdit with trimmed title and exits edit mode
describe('save edit on Enter', () => {
  it('calls onEdit with todo id and trimmed title when Enter pressed in edit input', async () => {
    const { user, props } = setup(activeTodo)
    await user.dblClick(screen.getByText('Buy groceries'))
    const input = screen.getByRole('textbox')
    await user.clear(input)
    await user.type(input, '  Fresh groceries  ')
    await user.keyboard('{Enter}')
    expect(props.onEdit).toHaveBeenCalledWith('todo-1', 'Fresh groceries')
  })

  it('exits edit mode after saving via Enter', async () => {
    const { user } = setup(activeTodo)
    await user.dblClick(screen.getByText('Buy groceries'))
    await user.keyboard('{Enter}')
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  })
})

// AC7: Escape cancels edit and restores original title
describe('cancel edit on Escape', () => {
  it('does not call onEdit when Escape is pressed in edit input', async () => {
    const { user, props } = setup(activeTodo)
    await user.dblClick(screen.getByText('Buy groceries'))
    const input = screen.getByRole('textbox')
    await user.clear(input)
    await user.type(input, 'Changed title')
    await user.keyboard('{Escape}')
    expect(props.onEdit).not.toHaveBeenCalled()
  })

  it('restores the original title and exits edit mode when Escape is pressed', async () => {
    const { user } = setup(activeTodo)
    await user.dblClick(screen.getByText('Buy groceries'))
    const input = screen.getByRole('textbox')
    await user.clear(input)
    await user.type(input, 'Changed title')
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(screen.getByText('Buy groceries')).toBeInTheDocument()
  })
})

// AC9: delete with confirmation step
describe('delete confirmation', () => {
  it('shows confirm and cancel buttons after clicking delete', async () => {
    const { user } = setup(activeTodo)
    await user.click(screen.getByRole('button', { name: /delete/i }))
    expect(screen.getByRole('button', { name: /confirm/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument()
  })

  it('calls onDelete with todo id after confirming delete', async () => {
    const { user, props } = setup(activeTodo)
    await user.click(screen.getByRole('button', { name: /delete/i }))
    await user.click(screen.getByRole('button', { name: /confirm/i }))
    expect(props.onDelete).toHaveBeenCalledWith('todo-1')
  })

  it('does not call onDelete when cancel is clicked after delete', async () => {
    const { user, props } = setup(activeTodo)
    await user.click(screen.getByRole('button', { name: /delete/i }))
    await user.click(screen.getByRole('button', { name: /cancel/i }))
    expect(props.onDelete).not.toHaveBeenCalled()
  })

  it('hides confirm/cancel buttons when cancel is clicked', async () => {
    const { user } = setup(activeTodo)
    await user.click(screen.getByRole('button', { name: /delete/i }))
    await user.click(screen.getByRole('button', { name: /cancel/i }))
    expect(screen.queryByRole('button', { name: /confirm/i })).not.toBeInTheDocument()
  })
})

// AC10: completed todos display with line-through (tested via aria-checked / data attribute, not CSS)
describe('completed todo visual indicator', () => {
  it('marks the title element with data-completed attribute for completed todos', () => {
    setup(completedTodo)
    const title = screen.getByText('Walk the dog')
    expect(title).toHaveAttribute('data-completed', 'true')
  })

  it('does not mark the title with data-completed for active todos', () => {
    setup(activeTodo)
    const title = screen.getByText('Buy groceries')
    expect(title).not.toHaveAttribute('data-completed', 'true')
  })
})
