import { describe, it, expect, vi, beforeEach } from 'vitest'
import { fetchTodos, createTodo, updateTodo, deleteTodo } from '../api/todos'

const mockTodo = {
  id: 'todo-1',
  title: 'Buy groceries',
  completed: false,
  createdAt: '2026-01-01T00:00:00.000Z',
}

function mockFetch(response: { ok: boolean; status?: number; body?: unknown }) {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      ok: response.ok,
      status: response.status ?? (response.ok ? 200 : 400),
      json: async () => response.body,
    })
  )
}

function mockFetchNetworkError() {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
}

beforeEach(() => {
  vi.unstubAllGlobals()
})

describe('fetchTodos', () => {
  it('should call GET /api/todos and return Todo[]', async () => {
    mockFetch({ ok: true, body: [mockTodo] })

    const result = await fetchTodos()

    expect(fetch).toHaveBeenCalledWith('/api/todos', expect.anything())
    expect(result).toEqual([mockTodo])
  })
})

describe('createTodo', () => {
  it('should call POST /api/todos with title and return the created Todo', async () => {
    mockFetch({ ok: true, status: 201, body: mockTodo })

    const result = await createTodo('Buy groceries')

    expect(fetch).toHaveBeenCalledWith(
      '/api/todos',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ title: 'Buy groceries' }),
      })
    )
    expect(result).toEqual(mockTodo)
  })
})

describe('updateTodo', () => {
  it('should call PATCH /api/todos/:id with patch and return the updated Todo', async () => {
    const updated = { ...mockTodo, completed: true }
    mockFetch({ ok: true, body: updated })

    const result = await updateTodo('todo-1', { completed: true })

    expect(fetch).toHaveBeenCalledWith(
      '/api/todos/todo-1',
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify({ completed: true }),
      })
    )
    expect(result).toEqual(updated)
  })
})

describe('deleteTodo', () => {
  it('should call DELETE /api/todos/:id and return void', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, status: 204, json: async () => null })
    )

    const result = await deleteTodo('todo-1')

    expect(fetch).toHaveBeenCalledWith(
      '/api/todos/todo-1',
      expect.objectContaining({ method: 'DELETE' })
    )
    expect(result).toBeUndefined()
  })
})

describe('error handling', () => {
  it('should throw a descriptive error when the API returns a non-OK status', async () => {
    mockFetch({ ok: false, status: 500, body: { message: 'Internal server error' } })

    await expect(fetchTodos()).rejects.toThrow('Internal server error')
  })

  it('should throw when the network is unreachable', async () => {
    mockFetchNetworkError()

    await expect(fetchTodos()).rejects.toThrow('Failed to fetch')
  })
})
