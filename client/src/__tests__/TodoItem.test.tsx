import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import TodoItem from '../components/TodoItem';
import * as todosApi from '../api/todos';

vi.mock('../api/todos');

const todo = { id: '1', title: 'Buy milk', completed: false, createdAt: '2026-03-30T00:00:00Z' };

describe('TodoItem', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('renders title and accessible checkbox reflecting completed state', () => {
    render(<TodoItem todo={todo} onUpdate={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.getByText('Buy milk')).toBeInTheDocument();
    const checkbox = screen.getByRole('checkbox', { name: /buy milk/i });
    expect(checkbox).not.toBeChecked();
  });

  it('calls toggleTodo and signals update on checkbox click', async () => {
    vi.mocked(todosApi.toggleTodo).mockResolvedValue({ ...todo, completed: true });
    const onUpdate = vi.fn();
    render(<TodoItem todo={todo} onUpdate={onUpdate} onDelete={vi.fn()} />);

    await userEvent.click(screen.getByRole('checkbox', { name: /buy milk/i }));

    await waitFor(() => {
      expect(todosApi.toggleTodo).toHaveBeenCalledWith('1', true);
      expect(onUpdate).toHaveBeenCalled();
    });
  });

  it('reverts checkbox and shows error when toggleTodo fails', async () => {
    vi.mocked(todosApi.toggleTodo).mockRejectedValue(new Error('Network error'));
    render(<TodoItem todo={todo} onUpdate={vi.fn()} onDelete={vi.fn()} />);

    await userEvent.click(screen.getByRole('checkbox', { name: /buy milk/i }));

    await waitFor(() => {
      expect(screen.getByRole('checkbox', { name: /buy milk/i })).not.toBeChecked();
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
  });

  it('enters edit mode on double-click, saves with Enter, cancels with Escape', async () => {
    vi.mocked(todosApi.updateTodoTitle).mockResolvedValue({ ...todo, title: 'Buy oat milk' });
    const onUpdate = vi.fn();
    render(<TodoItem todo={todo} onUpdate={onUpdate} onDelete={vi.fn()} />);

    await userEvent.dblClick(screen.getByText('Buy milk'));
    const input = screen.getByRole('textbox');
    expect(input).toBeInTheDocument();

    await userEvent.clear(input);
    await userEvent.type(input, 'Buy oat milk');
    await userEvent.keyboard('{Enter}');

    await waitFor(() => {
      expect(todosApi.updateTodoTitle).toHaveBeenCalledWith('1', 'Buy oat milk');
      expect(onUpdate).toHaveBeenCalled();
    });

    // Escape cancels without saving
    vi.mocked(todosApi.updateTodoTitle).mockClear();
    vi.mocked(onUpdate).mockClear();
    render(<TodoItem todo={todo} onUpdate={onUpdate} onDelete={vi.fn()} />);
    await userEvent.dblClick(screen.getAllByText('Buy milk')[0]);
    await userEvent.keyboard('{Escape}');
    expect(todosApi.updateTodoTitle).not.toHaveBeenCalled();
  });

  it('reverts title and shows error when updateTodoTitle fails', async () => {
    vi.mocked(todosApi.updateTodoTitle).mockRejectedValue(new Error('Save failed'));
    render(<TodoItem todo={todo} onUpdate={vi.fn()} onDelete={vi.fn()} />);

    await userEvent.dblClick(screen.getByText('Buy milk'));
    const input = screen.getByRole('textbox');
    await userEvent.clear(input);
    await userEvent.type(input, 'Buy oat milk');
    await userEvent.keyboard('{Enter}');

    await waitFor(() => {
      expect(screen.getByText('Buy milk')).toBeInTheDocument();
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
  });

  it('keeps todo in DOM and shows error when deleteTodo fails', async () => {
    vi.mocked(todosApi.deleteTodo).mockRejectedValue(new Error('Delete failed'));
    render(<TodoItem todo={todo} onUpdate={vi.fn()} onDelete={vi.fn()} />);

    await userEvent.click(screen.getByRole('button', { name: /delete buy milk/i }));
    await userEvent.click(screen.getByRole('button', { name: /confirm/i }));

    await waitFor(() => {
      expect(screen.getByText('Buy milk')).toBeInTheDocument();
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
  });

  it('shows confirmation then calls deleteTodo on confirm; accessible delete button', async () => {
    vi.mocked(todosApi.deleteTodo).mockResolvedValue(undefined);
    const onDelete = vi.fn();
    render(<TodoItem todo={todo} onUpdate={vi.fn()} onDelete={onDelete} />);

    const deleteBtn = screen.getByRole('button', { name: /delete buy milk/i });
    await userEvent.click(deleteBtn);

    // Confirmation step must appear
    const confirmBtn = screen.getByRole('button', { name: /confirm/i });
    await userEvent.click(confirmBtn);

    await waitFor(() => {
      expect(todosApi.deleteTodo).toHaveBeenCalledWith('1');
      expect(onDelete).toHaveBeenCalledWith('1');
    });
  });
});
