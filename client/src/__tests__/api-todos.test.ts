import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fetchTodos, createTodo, updateTodo, deleteTodo } from '../api/todos';
import type { Todo } from '../api/types';

const mockTodo: Todo = {
  id: '1',
  title: 'Buy milk',
  completed: false,
  createdAt: '2026-03-28T00:00:00.000Z',
};

beforeEach(() => {
  vi.restoreAllMocks();
});

describe('fetchTodos', () => {
  it('should return an array of todos on success', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve([mockTodo]),
    }));

    const result = await fetchTodos();
    expect(result).toEqual([mockTodo]);
    expect(fetch).toHaveBeenCalledWith('/api/todos', { signal: undefined });
  });

  it('should throw when the API returns a non-2xx status', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      json: () => Promise.resolve({ message: 'Internal Server Error' }),
    }));

    await expect(fetchTodos()).rejects.toThrow();
  });

  it('should throw a connection error when fetch itself fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    await expect(fetchTodos()).rejects.toThrow();
  });
});

describe('createTodo', () => {
  it('should POST to /api/todos and return the created todo', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: () => Promise.resolve(mockTodo),
    }));

    const result = await createTodo('Buy milk');
    expect(result).toEqual(mockTodo);
    expect(fetch).toHaveBeenCalledWith('/api/todos', expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({ title: 'Buy milk' }),
    }));
  });

  it('should throw when the API returns 400 for empty title', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      status: 400,
      json: () => Promise.resolve({ message: 'Title is required' }),
    }));

    await expect(createTodo('')).rejects.toThrow();
  });
});

describe('updateTodo', () => {
  it('should PATCH /api/todos/:id and return the updated todo', async () => {
    const updated = { ...mockTodo, completed: true };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(updated),
    }));

    const result = await updateTodo('1', { completed: true });
    expect(result).toEqual(updated);
    expect(fetch).toHaveBeenCalledWith('/api/todos/1', expect.objectContaining({
      method: 'PATCH',
      body: JSON.stringify({ completed: true }),
    }));
  });

  it('should throw when the todo is not found', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      json: () => Promise.resolve({ message: 'Todo not found' }),
    }));

    await expect(updateTodo('999', { completed: true })).rejects.toThrow();
  });
});

describe('deleteTodo', () => {
  it('should DELETE /api/todos/:id and return void', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      status: 204,
    }));

    await expect(deleteTodo('1')).resolves.toBeUndefined();
    expect(fetch).toHaveBeenCalledWith('/api/todos/1', expect.objectContaining({
      method: 'DELETE',
    }));
  });

  it('should throw when the todo is not found', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      json: () => Promise.resolve({ message: 'Todo not found' }),
    }));

    await expect(deleteTodo('999')).rejects.toThrow();
  });
});
