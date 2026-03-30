import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import CreateTodoForm from '../components/CreateTodoForm';
import * as todosApi from '../api/todos';

vi.mock('../api/todos');

const mockTodo = { id: '1', title: 'Buy milk', completed: false, createdAt: '2026-03-30T00:00:00Z' };

describe('CreateTodoForm', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('renders accessible input and submit button', () => {
    render(<CreateTodoForm />);
    expect(screen.getByRole('textbox', { name: /new todo/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /add/i })).toBeInTheDocument();
  });

  it('calls createTodo and clears input on valid submit', async () => {
    vi.mocked(todosApi.createTodo).mockResolvedValue(mockTodo);
    render(<CreateTodoForm />);

    await userEvent.type(screen.getByRole('textbox', { name: /new todo/i }), 'Buy milk');
    await userEvent.click(screen.getByRole('button', { name: /add/i }));

    await waitFor(() => {
      expect(todosApi.createTodo).toHaveBeenCalledWith('Buy milk');
      expect(screen.getByRole('textbox', { name: /new todo/i })).toHaveValue('');
    });
  });

  it('shows validation error and does not call API on empty/whitespace submit', async () => {
    render(<CreateTodoForm />);

    await userEvent.type(screen.getByRole('textbox', { name: /new todo/i }), '   ');
    await userEvent.click(screen.getByRole('button', { name: /add/i }));

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(todosApi.createTodo).not.toHaveBeenCalled();
  });

  it('shows error and preserves input when createTodo fails', async () => {
    vi.mocked(todosApi.createTodo).mockRejectedValue(new Error('Server error'));
    render(<CreateTodoForm />);

    await userEvent.type(screen.getByRole('textbox', { name: /new todo/i }), 'Buy milk');
    await userEvent.click(screen.getByRole('button', { name: /add/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.getByRole('textbox', { name: /new todo/i })).toHaveValue('Buy milk');
    });
  });

  it('disables submit button while request is in flight', async () => {
    let resolve: (value: typeof mockTodo) => void;
    vi.mocked(todosApi.createTodo).mockReturnValue(new Promise(r => { resolve = r; }));
    render(<CreateTodoForm />);

    await userEvent.type(screen.getByRole('textbox', { name: /new todo/i }), 'Buy milk');
    await userEvent.click(screen.getByRole('button', { name: /add/i }));

    expect(screen.getByRole('button', { name: /add/i })).toBeDisabled();

    resolve!(mockTodo);
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /add/i })).not.toBeDisabled();
    });
  });
});
