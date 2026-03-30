import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fetchTodos, createTodo, toggleTodo, updateTodoTitle, deleteTodo } from '../api/todos';

const mockTodo = { id: '1', title: 'Buy milk', completed: false, createdAt: '2026-03-30T00:00:00Z' };

function stubFetch(data: unknown) {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: true,
    json: async () => data,
  }));
}

function stubFetchError(message: string) {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: false,
    text: async () => message,
  }));
}

describe('api/todos', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('fetchTodos returns typed Todo[] on success', async () => {
    stubFetch([mockTodo]);
    const result = await fetchTodos();
    expect(result).toEqual([mockTodo]);
    expect(result[0].id).toBe('1');
    expect(result[0].completed).toBe(false);
  });

  it('createTodo POSTs to /api/todos and returns created Todo', async () => {
    stubFetch(mockTodo);
    const result = await createTodo('Buy milk');
    const fetchMock = vi.mocked(globalThis.fetch);
    expect(fetchMock).toHaveBeenCalledWith('/api/todos', expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({ title: 'Buy milk' }),
    }));
    expect(result).toEqual(mockTodo);
  });

  it('toggleTodo PATCHes /api/todos/:id with completed and returns updated Todo', async () => {
    const updated = { ...mockTodo, completed: true };
    stubFetch(updated);
    const result = await toggleTodo('1', true);
    const fetchMock = vi.mocked(globalThis.fetch);
    expect(fetchMock).toHaveBeenCalledWith('/api/todos/1', expect.objectContaining({
      method: 'PATCH',
      body: JSON.stringify({ completed: true }),
    }));
    expect(result.completed).toBe(true);
  });

  it('updateTodoTitle PATCHes /api/todos/:id with title and returns updated Todo', async () => {
    const updated = { ...mockTodo, title: 'Buy oat milk' };
    stubFetch(updated);
    const result = await updateTodoTitle('1', 'Buy oat milk');
    const fetchMock = vi.mocked(globalThis.fetch);
    expect(fetchMock).toHaveBeenCalledWith('/api/todos/1', expect.objectContaining({
      method: 'PATCH',
      body: JSON.stringify({ title: 'Buy oat milk' }),
    }));
    expect(result.title).toBe('Buy oat milk');
  });

  it('deleteTodo calls DELETE /api/todos/:id', async () => {
    stubFetch({});
    await deleteTodo('1');
    const fetchMock = vi.mocked(globalThis.fetch);
    expect(fetchMock).toHaveBeenCalledWith('/api/todos/1', expect.objectContaining({
      method: 'DELETE',
    }));
  });

  it('throws with API error message on non-OK response', async () => {
    stubFetchError('Internal Server Error');
    await expect(fetchTodos()).rejects.toThrow('Internal Server Error');
  });

  it('throws descriptive error on network failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    await expect(fetchTodos()).rejects.toThrow('Failed to fetch');
  });
});
