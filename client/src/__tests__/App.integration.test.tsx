import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'
import '@testing-library/jest-dom'
import type { Todo } from '../api/todos'

vi.mock('../api/todos')

import App from '../App'
import { fetchTodos, createTodo, updateTodo, deleteTodo } from '../api/todos'

const mockTodo: Todo = {
  id: 'todo-1',
  title: 'Buy groceries',
  completed: false,
  createdAt: '2026-01-01T00:00:00.000Z',
}

const mockTodo2: Todo = {
  id: 'todo-2',
  title: 'Walk the dog',
  completed: false,
  createdAt: '2026-01-01T00:01:00.000Z',
}

beforeEach(() => {
  vi.mocked(fetchTodos).mockResolvedValue([])
  vi.mocked(createTodo).mockResolvedValue(mockTodo)
  vi.mocked(updateTodo).mockResolvedValue(mockTodo)
  vi.mocked(deleteTodo).mockResolvedValue(undefined)
})

describe('App - initial load', () => {
  it('should call fetchTodos on mount and render todos as TodoItem components', async () => {
    vi.mocked(fetchTodos).mockResolvedValue([mockTodo, mockTodo2])

    render(<App />)

    await screen.findByText('Buy groceries')
    expect(screen.getByText('Walk the dog')).toBeInTheDocument()
    expect(fetchTodos).toHaveBeenCalledOnce()
  })

  it('should show a loading indicator while the initial fetch is in flight', async () => {
    let resolve!: (todos: Todo[]) => void
    vi.mocked(fetchTodos).mockReturnValue(new Promise(r => { resolve = r }))

    render(<App />)

    expect(screen.getByText(/loading/i)).toBeInTheDocument()

    await act(async () => { resolve([]) })

    expect(screen.queryByText(/loading/i)).not.toBeInTheDocument()
  })

  it('should render EmptyState when the todo list is empty', async () => {
    vi.mocked(fetchTodos).mockResolvedValue([])

    render(<App />)

    await screen.findByText(/no todos yet/i)
  })
})

describe('App - create todo', () => {
  it('should call createTodo with trimmed title and add the new todo to the list', async () => {
    const newTodo: Todo = { ...mockTodo, id: 'todo-new', title: 'New task' }
    vi.mocked(fetchTodos).mockResolvedValue([])
    vi.mocked(createTodo).mockResolvedValue(newTodo)

    render(<App />)
    await screen.findByText(/no todos yet/i)

    fireEvent.change(screen.getByRole('textbox'), { target: { value: '  New task  ' } })
    fireEvent.click(screen.getByRole('button', { name: /add/i }))

    expect(createTodo).toHaveBeenCalledWith('New task')
    await screen.findByText('New task')
  })
})

describe('App - toggle todo', () => {
  it('should call updateTodo with completed toggled when checkbox is clicked', async () => {
    vi.mocked(fetchTodos).mockResolvedValue([mockTodo])
    vi.mocked(updateTodo).mockResolvedValue({ ...mockTodo, completed: true })

    render(<App />)
    await screen.findByText('Buy groceries')

    fireEvent.click(screen.getByRole('checkbox'))

    expect(updateTodo).toHaveBeenCalledWith('todo-1', { completed: true })
  })
})

describe('App - edit todo', () => {
  it('should call updateTodo with new title when inline edit is confirmed', async () => {
    vi.mocked(fetchTodos).mockResolvedValue([mockTodo])
    vi.mocked(updateTodo).mockResolvedValue({ ...mockTodo, title: 'Buy vegetables' })

    render(<App />)
    await screen.findByText('Buy groceries')

    fireEvent.dblClick(screen.getByText('Buy groceries'))
    const input = screen.getByRole('textbox')
    fireEvent.change(input, { target: { value: 'Buy vegetables' } })
    fireEvent.keyDown(input, { key: 'Enter' })

    expect(updateTodo).toHaveBeenCalledWith('todo-1', { title: 'Buy vegetables' })
  })
})

describe('App - delete todo', () => {
  it('should call deleteTodo and remove the todo from the list after confirm', async () => {
    vi.mocked(fetchTodos).mockResolvedValue([mockTodo])

    render(<App />)
    await screen.findByText('Buy groceries')

    fireEvent.click(screen.getByRole('button', { name: /delete/i }))
    fireEvent.click(screen.getByRole('button', { name: /confirm/i }))

    expect(deleteTodo).toHaveBeenCalledWith('todo-1')
    await waitFor(() =>
      expect(screen.queryByText('Buy groceries')).not.toBeInTheDocument()
    )
  })
})

describe('App - error handling', () => {
  it('should display ErrorBanner with error message when an API call fails', async () => {
    vi.mocked(fetchTodos).mockRejectedValue(new Error('Failed to load todos'))

    render(<App />)

    await screen.findByText('Failed to load todos')
    expect(screen.getByRole('button', { name: /dismiss/i })).toBeInTheDocument()
  })
})
