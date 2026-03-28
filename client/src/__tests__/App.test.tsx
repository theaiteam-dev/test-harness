import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import type { Todo } from '../api/types';

vi.mock('../hooks/useTodos', () => ({
  useTodos: vi.fn(),
}));

import { useTodos } from '../hooks/useTodos';

const mockTodo: Todo = { id: '1', title: 'Buy milk', completed: false, createdAt: '2026-03-28T00:00:00.000Z' };

const defaultHookReturn = {
  todos: [mockTodo],
  loading: false,
  error: null,
  addTodo: vi.fn(),
  toggleTodo: vi.fn(),
  editTodo: vi.fn(),
  deleteTodo: vi.fn(),
};

beforeEach(() => {
  vi.mocked(useTodos).mockReturnValue({ ...defaultHookReturn, addTodo: vi.fn(), toggleTodo: vi.fn(), editTodo: vi.fn(), deleteTodo: vi.fn() });
});

describe('App', () => {
  it('should render the page header, AddTodo form, and TodoList', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: /todos/i })).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toBeInTheDocument();
    expect(screen.getByText('Buy milk')).toBeInTheDocument();
  });

  it('should call addTodo when a new todo is submitted via AddTodo', async () => {
    const addTodo = vi.fn();
    vi.mocked(useTodos).mockReturnValue({ ...defaultHookReturn, addTodo });

    render(<App />);

    await userEvent.type(screen.getByRole('textbox'), 'New task');
    await userEvent.click(screen.getByRole('button', { name: /add/i }));

    expect(addTodo).toHaveBeenCalledWith('New task');
  });

  it('should call toggleTodo when a todo checkbox is clicked', async () => {
    const toggleTodo = vi.fn();
    vi.mocked(useTodos).mockReturnValue({ ...defaultHookReturn, toggleTodo });

    render(<App />);

    await userEvent.click(screen.getByRole('checkbox'));

    expect(toggleTodo).toHaveBeenCalledWith('1');
  });

  it('should call deleteTodo when a todo is deleted', async () => {
    const deleteTodo = vi.fn();
    vi.mocked(useTodos).mockReturnValue({ ...defaultHookReturn, deleteTodo });

    render(<App />);

    await userEvent.click(screen.getByRole('button', { name: /delete/i }));
    await userEvent.click(screen.getByRole('button', { name: /confirm/i }));

    expect(deleteTodo).toHaveBeenCalledWith('1');
  });

  it('should call editTodo when a todo title is edited inline', async () => {
    const editTodo = vi.fn();
    vi.mocked(useTodos).mockReturnValue({ ...defaultHookReturn, editTodo });

    render(<App />);

    await userEvent.dblClick(screen.getByText('Buy milk'));
    const input = screen.getByRole('textbox', { name: '' });
    await userEvent.clear(input);
    await userEvent.type(input, 'new title');
    await userEvent.keyboard('{Enter}');

    expect(editTodo).toHaveBeenCalledWith('1', 'new title');
  });

  it('should display error in the TodoList error banner when hook returns an error', () => {
    vi.mocked(useTodos).mockReturnValue({ ...defaultHookReturn, error: 'Failed to load todos' });

    render(<App />);

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Failed to load todos')).toBeInTheDocument();
  });

  it('should show a loading indicator when loading is true', () => {
    vi.mocked(useTodos).mockReturnValue({ ...defaultHookReturn, todos: [], loading: true });

    render(<App />);

    expect(screen.getByRole('status')).toBeInTheDocument();
  });
});
