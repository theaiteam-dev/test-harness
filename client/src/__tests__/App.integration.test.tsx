import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import App from '../App';
import * as todosApi from '../api/todos';

vi.mock('../api/todos');

const existingTodo = { id: '1', title: 'Buy milk', completed: false, createdAt: '2026-03-30T00:00:00Z' };
const newTodo = { id: '2', title: 'Walk dog', completed: false, createdAt: '2026-03-30T00:00:00Z' };

describe('App integration', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(todosApi.fetchTodos).mockResolvedValue([existingTodo]);
  });

  it('renders header, form, and todo list on mount', async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Buy milk')).toBeInTheDocument();
    });

    expect(screen.getByRole('heading', { name: /todos/i })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /new todo/i })).toBeInTheDocument();
    expect(screen.getByRole('list')).toBeInTheDocument();
  });

  it('shows error and preserves input when createTodo fails', async () => {
    vi.mocked(todosApi.createTodo).mockRejectedValue(new Error('Server error'));
    render(<App />);
    await waitFor(() => screen.getByText('Buy milk'));

    await userEvent.type(screen.getByRole('textbox', { name: /new todo/i }), 'Walk dog');
    await userEvent.click(screen.getByRole('button', { name: /add/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.getByRole('textbox', { name: /new todo/i })).toHaveValue('Walk dog');
    });
  });

  it('creating a todo via the form adds it to the list without reload', async () => {
    vi.mocked(todosApi.createTodo).mockResolvedValue(newTodo);
    render(<App />);
    await waitFor(() => screen.getByText('Buy milk'));

    await userEvent.type(screen.getByRole('textbox', { name: /new todo/i }), 'Walk dog');
    await userEvent.click(screen.getByRole('button', { name: /add/i }));

    await waitFor(() => {
      expect(screen.getByText('Walk dog')).toBeInTheDocument();
      expect(screen.getByRole('textbox', { name: /new todo/i })).toHaveValue('');
    });
  });

  it('toggling a todo updates UI reactively; reverts and shows error on failure', async () => {
    const toggled = { ...existingTodo, completed: true };
    vi.mocked(todosApi.toggleTodo).mockResolvedValueOnce(toggled);
    render(<App />);
    await waitFor(() => screen.getByText('Buy milk'));

    const checkbox = screen.getByRole('checkbox', { name: /buy milk/i });
    await userEvent.click(checkbox);

    await waitFor(() => {
      expect(screen.getByRole('checkbox', { name: /buy milk/i })).toBeChecked();
    });

    // Failure path: second toggle fails — reverts + error
    vi.mocked(todosApi.toggleTodo).mockRejectedValueOnce(new Error('Network error'));
    await userEvent.click(screen.getByRole('checkbox', { name: /buy milk/i }));

    await waitFor(() => {
      expect(screen.getByRole('checkbox', { name: /buy milk/i })).toBeChecked();
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
  });

  it('deleting a todo removes it from the list; keeps it and shows error on failure', async () => {
    vi.mocked(todosApi.deleteTodo).mockResolvedValueOnce(undefined);
    render(<App />);
    await waitFor(() => screen.getByText('Buy milk'));

    await userEvent.click(screen.getByRole('button', { name: /delete buy milk/i }));
    await userEvent.click(screen.getByRole('button', { name: /confirm/i }));

    await waitFor(() => {
      expect(screen.queryByText('Buy milk')).not.toBeInTheDocument();
    });

    // Failure path: re-render with todo, delete fails — todo stays + error
    vi.mocked(todosApi.fetchTodos).mockResolvedValue([existingTodo]);
    vi.mocked(todosApi.deleteTodo).mockRejectedValueOnce(new Error('Delete failed'));
    render(<App />);
    await waitFor(() => screen.getAllByText('Buy milk')[0]);

    await userEvent.click(screen.getAllByRole('button', { name: /delete buy milk/i })[0]);
    await userEvent.click(screen.getAllByRole('button', { name: /confirm/i })[0]);

    await waitFor(() => {
      expect(screen.getAllByText('Buy milk')[0]).toBeInTheDocument();
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
  });

  it('editing a todo title updates list; reverts and shows error on failure', async () => {
    vi.mocked(todosApi.updateTodoTitle).mockResolvedValueOnce({ ...existingTodo, title: 'Buy oat milk' });
    render(<App />);
    await waitFor(() => screen.getByText('Buy milk'));

    await userEvent.dblClick(screen.getByText('Buy milk'));
    const input = screen.getByRole('textbox');
    await userEvent.clear(input);
    await userEvent.type(input, 'Buy oat milk');
    await userEvent.keyboard('{Enter}');

    await waitFor(() => {
      expect(screen.getByText('Buy oat milk')).toBeInTheDocument();
    });

    // Failure path: edit fails — reverts + error
    vi.mocked(todosApi.updateTodoTitle).mockRejectedValueOnce(new Error('Save failed'));
    await userEvent.dblClick(screen.getByText('Buy oat milk'));
    const input2 = screen.getByRole('textbox');
    await userEvent.clear(input2);
    await userEvent.type(input2, 'Buy something else');
    await userEvent.keyboard('{Enter}');

    await waitFor(() => {
      expect(screen.getByText('Buy oat milk')).toBeInTheDocument();
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
  });
});
