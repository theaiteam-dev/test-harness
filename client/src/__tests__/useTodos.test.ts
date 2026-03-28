import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useTodos } from '../hooks/useTodos';
import type { Todo } from '../api/types';

vi.mock('../api/todos', () => ({
  fetchTodos: vi.fn(),
  createTodo: vi.fn(),
  updateTodo: vi.fn(),
  deleteTodo: vi.fn(),
}));

import * as todosApi from '../api/todos';

const mockTodo: Todo = {
  id: '1',
  title: 'Buy milk',
  completed: false,
  createdAt: '2026-03-28T00:00:00.000Z',
};

const mockTodo2: Todo = {
  id: '2',
  title: 'Walk dog',
  completed: false,
  createdAt: '2026-03-28T01:00:00.000Z',
};

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(todosApi.fetchTodos).mockResolvedValue([mockTodo]);
});

describe('useTodos', () => {
  it('should fetch todos on mount and set loading correctly', async () => {
    const { result } = renderHook(() => useTodos());

    expect(result.current.loading).toBe(true);

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.todos).toEqual([mockTodo]);
    expect(result.current.error).toBeNull();
  });

  it('should set error when fetch fails on mount', async () => {
    vi.mocked(todosApi.fetchTodos).mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useTodos());

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.error).toBe('Network error');
    expect(result.current.todos).toEqual([]);
  });

  it('should add a new todo via addTodo', async () => {
    const newTodo: Todo = { ...mockTodo2 };
    vi.mocked(todosApi.createTodo).mockResolvedValue(newTodo);

    const { result } = renderHook(() => useTodos());
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.addTodo('Walk dog');
    });

    expect(todosApi.createTodo).toHaveBeenCalledWith('Walk dog');
    expect(result.current.todos).toContainEqual(newTodo);
  });

  it('should toggle a todo via toggleTodo', async () => {
    const toggled: Todo = { ...mockTodo, completed: true };
    vi.mocked(todosApi.updateTodo).mockResolvedValue(toggled);

    const { result } = renderHook(() => useTodos());
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.toggleTodo('1');
    });

    expect(todosApi.updateTodo).toHaveBeenCalledWith('1', { completed: true });
    expect(result.current.todos.find(t => t.id === '1')?.completed).toBe(true);
  });

  it('should edit a todo title via editTodo', async () => {
    const edited: Todo = { ...mockTodo, title: 'Buy oat milk' };
    vi.mocked(todosApi.updateTodo).mockResolvedValue(edited);

    const { result } = renderHook(() => useTodos());
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.editTodo('1', 'Buy oat milk');
    });

    expect(todosApi.updateTodo).toHaveBeenCalledWith('1', { title: 'Buy oat milk' });
    expect(result.current.todos.find(t => t.id === '1')?.title).toBe('Buy oat milk');
  });

  it('should remove a todo via deleteTodo', async () => {
    vi.mocked(todosApi.deleteTodo).mockResolvedValue(undefined);

    const { result } = renderHook(() => useTodos());
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.deleteTodo('1');
    });

    expect(todosApi.deleteTodo).toHaveBeenCalledWith('1');
    expect(result.current.todos.find(t => t.id === '1')).toBeUndefined();
  });

  it('should set error when an action fails', async () => {
    vi.mocked(todosApi.createTodo).mockRejectedValue(new Error('Server error'));

    const { result } = renderHook(() => useTodos());
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.addTodo('New todo');
    });

    expect(result.current.error).toBe('Server error');
  });
});
