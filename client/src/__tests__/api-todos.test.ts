import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  fetchTodos,
  createTodo,
  toggleTodo,
  updateTodoTitle,
  deleteTodo,
} from '../api/todos'

const mockTodo = {
  id: 'todo-1',
  title: 'Buy groceries',
  completed: false,
  createdAt: '2026-04-03T00:00:00.000Z',
}

const mockFetch = vi.fn()

beforeEach(() => {
  vi.stubGlobal('fetch', mockFetch)
  mockFetch.mockReset()
})

describe('fetchTodos', () => {
  it('should call GET /api/todos and return Todo[]', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [mockTodo],
    })

    const result = await fetchTodos()

    expect(mockFetch).toHaveBeenCalledWith('/api/todos', expect.objectContaining({ method: 'GET' }))
    expect(result).toEqual([mockTodo])
    expect(result[0].id).toBe('todo-1')
    expect(result[0].title).toBe('Buy groceries')
    expect(result[0].completed).toBe(false)
    expect(result[0].createdAt).toBe('2026-04-03T00:00:00.000Z')
  })

  it('should reject with a meaningful error message on non-OK response', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      json: async () => ({ message: 'Internal server error' }),
    })

    await expect(fetchTodos()).rejects.toThrow('Internal server error')
  })

  it('should reject with a meaningful error when response body is not JSON', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 502,
      statusText: 'Bad Gateway',
      json: async () => { throw new SyntaxError('Unexpected token') },
    })

    await expect(fetchTodos()).rejects.toThrow('Bad Gateway')
  })
})

describe('createTodo', () => {
  it('should call POST /api/todos with title and return created Todo', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockTodo,
    })

    const result = await createTodo('Buy groceries')

    expect(mockFetch).toHaveBeenCalledWith(
      '/api/todos',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ title: 'Buy groceries' }),
      })
    )
    expect(result).toEqual(mockTodo)
  })

  it('should reject with a meaningful error message on non-OK response', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      json: async () => ({ message: 'Title is required' }),
    })

    await expect(createTodo('')).rejects.toThrow('Title is required')
  })
})

describe('toggleTodo', () => {
  it('should call PATCH /api/todos/:id with completed flag and return updated Todo', async () => {
    const updated = { ...mockTodo, completed: true }
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => updated,
    })

    const result = await toggleTodo('todo-1', true)

    expect(mockFetch).toHaveBeenCalledWith(
      '/api/todos/todo-1',
      expect.objectContaining({
        method: 'PATCH',
        headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ completed: true }),
      })
    )
    expect(result.completed).toBe(true)
    expect(result.id).toBe('todo-1')
  })

  it('should reject with a meaningful error message on non-OK response', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      json: async () => ({ message: 'Todo not found' }),
    })

    await expect(toggleTodo('nonexistent', true)).rejects.toThrow('Todo not found')
  })
})

describe('updateTodoTitle', () => {
  it('should call PATCH /api/todos/:id with new title and return updated Todo', async () => {
    const updated = { ...mockTodo, title: 'Buy organic groceries' }
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => updated,
    })

    const result = await updateTodoTitle('todo-1', 'Buy organic groceries')

    expect(mockFetch).toHaveBeenCalledWith(
      '/api/todos/todo-1',
      expect.objectContaining({
        method: 'PATCH',
        headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ title: 'Buy organic groceries' }),
      })
    )
    expect(result.title).toBe('Buy organic groceries')
    expect(result.id).toBe('todo-1')
  })

  it('should reject with a meaningful error message on non-OK response', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      json: async () => ({ message: 'Todo not found' }),
    })

    await expect(updateTodoTitle('nonexistent', 'New title')).rejects.toThrow('Todo not found')
  })
})

describe('deleteTodo', () => {
  it('should call DELETE /api/todos/:id and return void', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 204,
    })

    const result = await deleteTodo('todo-1')

    expect(mockFetch).toHaveBeenCalledWith(
      '/api/todos/todo-1',
      expect.objectContaining({ method: 'DELETE' })
    )
    expect(result).toBeUndefined()
  })

  it('should reject with a meaningful error message on non-OK response', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      json: async () => ({ message: 'Todo not found' }),
    })

    await expect(deleteTodo('nonexistent')).rejects.toThrow('Todo not found')
  })

  it('should reject with a meaningful error when response body is not JSON', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 504,
      statusText: 'Gateway Timeout',
      json: async () => { throw new SyntaxError('Unexpected token') },
    })

    await expect(deleteTodo('todo-1')).rejects.toThrow('Gateway Timeout')
  })
})
