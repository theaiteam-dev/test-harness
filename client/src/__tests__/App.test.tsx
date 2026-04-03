import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi, beforeEach } from 'vitest'
import App from '../App'
import * as todosApi from '../api/todos'
import type { Todo } from '../api/todos'

vi.mock('../api/todos')

const mockFetchTodos = vi.mocked(todosApi.fetchTodos)
const mockCreateTodo = vi.mocked(todosApi.createTodo)
const mockToggleTodo = vi.mocked(todosApi.toggleTodo)
const mockUpdateTodoTitle = vi.mocked(todosApi.updateTodoTitle)
const mockDeleteTodo = vi.mocked(todosApi.deleteTodo)

const todoA: Todo = { id: '1', title: 'Buy groceries', completed: false, createdAt: '2026-04-03T00:00:00.000Z' }
const todoB: Todo = { id: '2', title: 'Walk the dog', completed: true, createdAt: '2026-04-03T00:00:00.000Z' }

beforeEach(() => {
  vi.resetAllMocks()
})

// AC1: On mount, fetches todos and renders TodoItem components
describe('AC1: initial fetch renders todo list', () => {
  it('fetches todos on mount and renders them as TodoItem components', async () => {
    mockFetchTodos.mockResolvedValue([todoA, todoB])

    render(<App />)

    await waitFor(() => {
      expect(screen.getByRole('checkbox', { name: /Buy groceries/i })).toBeInTheDocument()
      expect(screen.getByRole('checkbox', { name: /Walk the dog/i })).toBeInTheDocument()
    })
  })
})

// AC2: createTodo success - new todo appears at end, input clears
describe('AC2: createTodo success', () => {
  it('appends new todo to the list and clears the input on success', async () => {
    const newTodo: Todo = { id: '3', title: 'Feed the cat', completed: false, createdAt: '2026-04-03T00:00:00.000Z' }
    mockFetchTodos.mockResolvedValue([todoA])
    mockCreateTodo.mockResolvedValue(newTodo)

    const user = userEvent.setup()
    render(<App />)

    await waitFor(() => screen.getByRole('checkbox', { name: /Buy groceries/i }))

    const input = screen.getByPlaceholderText(/Add a todo/i)
    await user.type(input, 'Feed the cat')
    await user.click(screen.getByRole('button', { name: /add/i }))

    await waitFor(() => {
      expect(screen.getByRole('checkbox', { name: /Feed the cat/i })).toBeInTheDocument()
    })
    expect(input).toHaveValue('')
  })
})

// AC3: toggleTodo success - completed state updates visually
describe('AC3: toggleTodo success', () => {
  it('updates todo completed state visually when toggle succeeds', async () => {
    const toggled: Todo = { ...todoA, completed: true }
    mockFetchTodos.mockResolvedValue([todoA])
    mockToggleTodo.mockResolvedValue(toggled)

    const user = userEvent.setup()
    render(<App />)

    await waitFor(() => screen.getByRole('checkbox', { name: /Buy groceries/i }))

    const checkbox = screen.getByRole('checkbox', { name: /Buy groceries/i })
    expect(checkbox).not.toBeChecked()

    await user.click(checkbox)

    await waitFor(() => {
      expect(screen.getByRole('checkbox', { name: /Buy groceries/i })).toBeChecked()
    })
  })
})

// AC4: updateTodoTitle success - title updates in the list
describe('AC4: updateTodoTitle success', () => {
  it('updates the todo title in the list when edit succeeds', async () => {
    const updated: Todo = { ...todoA, title: 'Buy organic groceries' }
    mockFetchTodos.mockResolvedValue([todoA])
    mockUpdateTodoTitle.mockResolvedValue(updated)

    const user = userEvent.setup()
    render(<App />)

    await waitFor(() => screen.getByText('Buy groceries'))

    // Enter edit mode via double-click
    await user.dblClick(screen.getByText('Buy groceries'))
    const editInput = screen.getByRole('textbox', { name: '' })
    await user.clear(editInput)
    await user.type(editInput, 'Buy organic groceries')
    await user.keyboard('{Enter}')

    await waitFor(() => {
      expect(screen.getByText('Buy organic groceries')).toBeInTheDocument()
    })
  })
})

// AC5: deleteTodo success - todo removed from list
describe('AC5: deleteTodo success', () => {
  it('removes the todo from the list when delete is confirmed', async () => {
    mockFetchTodos.mockResolvedValue([todoA, todoB])
    mockDeleteTodo.mockResolvedValue(undefined)

    const user = userEvent.setup()
    render(<App />)

    await waitFor(() => screen.getByRole('checkbox', { name: /Buy groceries/i }))

    const deleteButtons = screen.getAllByRole('button', { name: /delete/i })
    await user.click(deleteButtons[0])
    await user.click(screen.getByRole('button', { name: /confirm/i }))

    await waitFor(() => {
      expect(screen.queryByRole('checkbox', { name: /Buy groceries/i })).not.toBeInTheDocument()
    })
  })
})

// AC6: createTodo failure - ErrorBanner shows error, input preserved
describe('AC6: createTodo failure', () => {
  it('shows ErrorBanner with error message and preserves input when createTodo fails', async () => {
    mockFetchTodos.mockResolvedValue([todoA])
    mockCreateTodo.mockRejectedValue(new Error('Failed to create todo'))

    const user = userEvent.setup()
    render(<App />)

    await waitFor(() => screen.getByRole('checkbox', { name: /Buy groceries/i }))

    const input = screen.getByPlaceholderText(/Add a todo/i)
    await user.type(input, 'New task')
    await user.click(screen.getByRole('button', { name: /add/i }))

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Failed to create todo')
    })
    expect(input).toHaveValue('New task')
  })
})

// AC7: toggleTodo failure - todo reverts, ErrorBanner shown
describe('AC7: toggleTodo failure', () => {
  it('reverts todo to previous state and shows ErrorBanner when toggleTodo fails', async () => {
    mockFetchTodos.mockResolvedValue([todoA])
    mockToggleTodo.mockRejectedValue(new Error('Toggle failed'))

    const user = userEvent.setup()
    render(<App />)

    await waitFor(() => screen.getByRole('checkbox', { name: /Buy groceries/i }))

    const checkbox = screen.getByRole('checkbox', { name: /Buy groceries/i })
    await user.click(checkbox)

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Toggle failed')
    })
    expect(screen.getByRole('checkbox', { name: /Buy groceries/i })).not.toBeChecked()
  })
})

// AC8: deleteTodo failure - todo remains, ErrorBanner shown
describe('AC8: deleteTodo failure', () => {
  it('keeps todo in list and shows ErrorBanner when deleteTodo fails', async () => {
    mockFetchTodos.mockResolvedValue([todoA])
    mockDeleteTodo.mockRejectedValue(new Error('Delete failed'))

    const user = userEvent.setup()
    render(<App />)

    await waitFor(() => screen.getByRole('checkbox', { name: /Buy groceries/i }))

    await user.click(screen.getByRole('button', { name: /delete/i }))
    await user.click(screen.getByRole('button', { name: /confirm/i }))

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Delete failed')
    })
    expect(screen.getByRole('checkbox', { name: /Buy groceries/i })).toBeInTheDocument()
  })
})

// AC9: initial fetch failure - ErrorBanner shows error
describe('AC9: fetchTodos failure', () => {
  it('shows ErrorBanner with error message when initial fetch fails', async () => {
    mockFetchTodos.mockRejectedValue(new Error('Network error'))

    render(<App />)

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Network error')
    })
  })
})

// AC10: empty list shows EmptyState after successful fetch
describe('AC10: empty state after fetch', () => {
  it('renders EmptyState when fetchTodos resolves with empty array', async () => {
    mockFetchTodos.mockResolvedValue([])

    render(<App />)

    await waitFor(() => {
      expect(screen.getByRole('status')).toBeInTheDocument()
    })
  })
})

// AC11: EmptyState NOT shown while loading
describe('AC11: no EmptyState during loading', () => {
  it('does not show EmptyState while the initial fetch is in progress', async () => {
    let resolvePromise!: (todos: Todo[]) => void
    mockFetchTodos.mockReturnValue(
      new Promise<Todo[]>((resolve) => { resolvePromise = resolve })
    )

    render(<App />)

    // EmptyState (role="status") should not be present while loading
    expect(screen.queryByRole('status')).not.toBeInTheDocument()

    // Resolve fetch so we don't leave dangling promises
    resolvePromise([])
    await waitFor(() => screen.getByRole('status'))
  })
})
