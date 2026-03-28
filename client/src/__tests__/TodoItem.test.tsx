import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TodoItem } from '../components/TodoItem';
import type { Todo } from '../api/types';

const mockTodo: Todo = {
  id: '1',
  title: 'Buy milk',
  completed: false,
  createdAt: '2026-03-28T00:00:00.000Z',
};

const completedTodo: Todo = { ...mockTodo, completed: true };

describe('TodoItem', () => {
  it('should display the todo title and a checkbox reflecting completed status', () => {
    render(<TodoItem todo={mockTodo} onToggle={vi.fn()} onEdit={vi.fn()} onDelete={vi.fn()} />);

    expect(screen.getByText('Buy milk')).toBeInTheDocument();
    expect(screen.getByRole('checkbox')).not.toBeChecked();
  });

  it('should show checkbox as checked for a completed todo', () => {
    render(<TodoItem todo={completedTodo} onToggle={vi.fn()} onEdit={vi.fn()} onDelete={vi.fn()} />);

    expect(screen.getByRole('checkbox')).toBeChecked();
  });

  it('should display a completed todo title with line-through text decoration', () => {
    render(<TodoItem todo={completedTodo} onToggle={vi.fn()} onEdit={vi.fn()} onDelete={vi.fn()} />);

    expect(screen.getByText('Buy milk')).toHaveStyle('text-decoration: line-through');
  });

  it('should call onToggle with todo id when checkbox is clicked', async () => {
    const onToggle = vi.fn();
    render(<TodoItem todo={mockTodo} onToggle={onToggle} onEdit={vi.fn()} onDelete={vi.fn()} />);

    await userEvent.click(screen.getByRole('checkbox'));

    expect(onToggle).toHaveBeenCalledWith('1');
  });

  it('should enter edit mode with current title pre-filled when edit is triggered', async () => {
    render(<TodoItem todo={mockTodo} onToggle={vi.fn()} onEdit={vi.fn()} onDelete={vi.fn()} />);

    await userEvent.dblClick(screen.getByText('Buy milk'));

    expect(screen.getByRole('textbox')).toHaveValue('Buy milk');
  });

  it('should call onEdit and exit edit mode when Enter is pressed', async () => {
    const onEdit = vi.fn();
    render(<TodoItem todo={mockTodo} onToggle={vi.fn()} onEdit={onEdit} onDelete={vi.fn()} />);

    await userEvent.dblClick(screen.getByText('Buy milk'));
    const input = screen.getByRole('textbox');
    await userEvent.clear(input);
    await userEvent.type(input, 'Buy oat milk');
    await userEvent.keyboard('{Enter}');

    expect(onEdit).toHaveBeenCalledWith('1', 'Buy oat milk');
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('should cancel edit mode without calling onEdit when Escape is pressed', async () => {
    const onEdit = vi.fn();
    render(<TodoItem todo={mockTodo} onToggle={vi.fn()} onEdit={onEdit} onDelete={vi.fn()} />);

    await userEvent.dblClick(screen.getByText('Buy milk'));
    await userEvent.keyboard('{Escape}');

    expect(onEdit).not.toHaveBeenCalled();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('should show delete confirmation when delete is clicked', async () => {
    render(<TodoItem todo={mockTodo} onToggle={vi.fn()} onEdit={vi.fn()} onDelete={vi.fn()} />);

    await userEvent.click(screen.getByRole('button', { name: /delete/i }));

    expect(screen.getByText(/are you sure/i)).toBeInTheDocument();
  });

  it('should call onDelete with todo id when delete is confirmed', async () => {
    const onDelete = vi.fn();
    render(<TodoItem todo={mockTodo} onToggle={vi.fn()} onEdit={vi.fn()} onDelete={onDelete} />);

    await userEvent.click(screen.getByRole('button', { name: /delete/i }));
    await userEvent.click(screen.getByRole('button', { name: /confirm/i }));

    expect(onDelete).toHaveBeenCalledWith('1');
  });

  it('should disable interactive elements when loading is true', () => {
    render(<TodoItem todo={mockTodo} onToggle={vi.fn()} onEdit={vi.fn()} onDelete={vi.fn()} loading={true} />);

    expect(screen.getByRole('checkbox')).toBeDisabled();
    expect(screen.getByRole('button', { name: /delete/i })).toBeDisabled();
  });
});
