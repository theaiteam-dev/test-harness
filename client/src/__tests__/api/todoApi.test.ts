import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fetchTodos, createTodo, updateTodo, deleteTodo } from '../../api/todoApi';
import type { Todo } from '../../types/todo';

const mockTodo: Todo = {
  id: '1',
  title: 'Buy milk',
  completed: false,
  createdAt: '2026-04-01T00:00:00.000Z',
};

function mockFetch(body: unknown, status = 200): ReturnType<typeof vi.fn> {
  return vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: vi.fn().mockResolvedValue(body),
  });
}

function mockFetchNetworkError(): ReturnType<typeof vi.fn> {
  return vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
}

beforeEach(() => {
  vi.restoreAllMocks();
});

describe('fetchTodos', () => {
  it('calls GET /api/todos and returns Todo[]', async () => {
    vi.stubGlobal('fetch', mockFetch([mockTodo]));

    const result = await fetchTodos();

    expect(fetch).toHaveBeenCalledWith('/api/todos');
    expect(result).toEqual([mockTodo]);
  });

  it('throws with API error message on non-OK response', async () => {
    vi.stubGlobal('fetch', mockFetch({ message: 'Internal server error' }, 500));

    await expect(fetchTodos()).rejects.toThrow('Internal server error');
  });

  it('throws descriptive message on network error', async () => {
    vi.stubGlobal('fetch', mockFetchNetworkError());

    await expect(fetchTodos()).rejects.toThrow(/connection|network|unreachable/i);
  });
});

describe('createTodo', () => {
  it('calls POST /api/todos with title and returns created Todo', async () => {
    vi.stubGlobal('fetch', mockFetch(mockTodo, 201));

    const result = await createTodo('Buy milk');

    expect(fetch).toHaveBeenCalledWith('/api/todos', expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({ title: 'Buy milk' }),
    }));
    expect(result).toEqual(mockTodo);
  });

  it('throws with API error message when title is missing (400)', async () => {
    vi.stubGlobal('fetch', mockFetch({ message: 'Title is required' }, 400));

    await expect(createTodo('')).rejects.toThrow('Title is required');
  });

  it('throws descriptive message on network error', async () => {
    vi.stubGlobal('fetch', mockFetchNetworkError());

    await expect(createTodo('Buy milk')).rejects.toThrow(/connection|network|unreachable/i);
  });
});

describe('updateTodo', () => {
  it('calls PATCH /api/todos/:id with updates and returns updated Todo', async () => {
    const updated = { ...mockTodo, completed: true };
    vi.stubGlobal('fetch', mockFetch(updated));

    const result = await updateTodo('1', { completed: true });

    expect(fetch).toHaveBeenCalledWith('/api/todos/1', expect.objectContaining({
      method: 'PATCH',
      body: JSON.stringify({ completed: true }),
    }));
    expect(result).toEqual(updated);
  });

  it('throws with API error message when todo not found (404)', async () => {
    vi.stubGlobal('fetch', mockFetch({ message: 'Todo not found' }, 404));

    await expect(updateTodo('999', { completed: true })).rejects.toThrow('Todo not found');
  });
});

describe('deleteTodo', () => {
  it('calls DELETE /api/todos/:id and returns void on success', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, status: 204 }));

    const result = await deleteTodo('1');

    expect(fetch).toHaveBeenCalledWith('/api/todos/1', expect.objectContaining({
      method: 'DELETE',
    }));
    expect(result).toBeUndefined();
  });

  it('throws with API error message when todo not found (404)', async () => {
    vi.stubGlobal('fetch', mockFetch({ message: 'Todo not found' }, 404));

    await expect(deleteTodo('999')).rejects.toThrow('Todo not found');
  });
});
