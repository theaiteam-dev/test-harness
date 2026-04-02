import { describe, it, expect, vi, beforeEach } from 'vitest'
import { fetchTodos, createTodo, updateTodo, deleteTodo } from '../api'
import type { Todo } from '../types'

const mockTodo: Todo = {
  id: '1',
  title: 'Buy milk',
  completed: false,
  createdAt: '2026-04-02T00:00:00.000Z',
}

function mockFetch(body: unknown, status = 200) {
  return vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  })
}

beforeEach(() => {
  vi.restoreAllMocks()
})

describe('fetchTodos', () => {
  it('calls GET /api/todos and returns Todo[]', async () => {
    vi.stubGlobal('fetch', mockFetch([mockTodo]))

    const result = await fetchTodos()

    expect(fetch).toHaveBeenCalledWith('/api/todos', expect.objectContaining({ method: 'GET' }))
    expect(result).toEqual([mockTodo])
  })

  it('throws with status code when response is not ok', async () => {
    vi.stubGlobal('fetch', mockFetch({ message: 'Server error' }, 500))

    await expect(fetchTodos()).rejects.toThrow('500')
  })

  it('propagates network errors with clear message', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    await expect(fetchTodos()).rejects.toThrow('Failed to fetch')
  })
})

describe('createTodo', () => {
  it('calls POST /api/todos with title and returns created Todo', async () => {
    vi.stubGlobal('fetch', mockFetch(mockTodo, 201))

    const result = await createTodo('Buy milk')

    expect(fetch).toHaveBeenCalledWith(
      '/api/todos',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ title: 'Buy milk' }),
      }),
    )
    expect(result).toEqual(mockTodo)
  })

  it('throws with status code when response is not ok', async () => {
    vi.stubGlobal('fetch', mockFetch({ message: 'Bad request' }, 400))

    await expect(createTodo('')).rejects.toThrow('400')
  })

  it('propagates network errors with clear message', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    await expect(createTodo('Buy milk')).rejects.toThrow('Failed to fetch')
  })
})

describe('updateTodo', () => {
  it('calls PATCH /api/todos/:id with fields and returns updated Todo', async () => {
    const updated = { ...mockTodo, completed: true }
    vi.stubGlobal('fetch', mockFetch(updated))

    const result = await updateTodo('1', { completed: true })

    expect(fetch).toHaveBeenCalledWith(
      '/api/todos/1',
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify({ completed: true }),
      }),
    )
    expect(result).toEqual(updated)
  })

  it('throws with status code when response is not ok', async () => {
    vi.stubGlobal('fetch', mockFetch({ message: 'Not found' }, 404))

    await expect(updateTodo('missing', { completed: true })).rejects.toThrow('404')
  })

  it('propagates network errors with clear message', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    await expect(updateTodo('1', { completed: true })).rejects.toThrow('Failed to fetch')
  })
})

describe('deleteTodo', () => {
  it('calls DELETE /api/todos/:id and resolves on success', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, status: 204 }))

    await expect(deleteTodo('1')).resolves.toBeUndefined()
    expect(fetch).toHaveBeenCalledWith(
      '/api/todos/1',
      expect.objectContaining({ method: 'DELETE' }),
    )
  })

  it('throws with status code when response is not ok', async () => {
    vi.stubGlobal('fetch', mockFetch({ message: 'Not found' }, 404))

    await expect(deleteTodo('missing')).rejects.toThrow('404')
  })

  it('propagates network errors with clear message', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    await expect(deleteTodo('1')).rejects.toThrow('Failed to fetch')
  })
})
