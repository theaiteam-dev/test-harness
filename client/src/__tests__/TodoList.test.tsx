import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TodoList } from '../components/TodoList';
import type { Todo } from '../api/types';

const todo1: Todo = { id: '1', title: 'Buy milk', completed: false, createdAt: '2026-03-28T00:00:00.000Z' };
const todo2: Todo = { id: '2', title: 'Walk dog', completed: true, createdAt: '2026-03-28T01:00:00.000Z' };

const defaultProps = {
  onToggle: vi.fn(),
  onEdit: vi.fn(),
  onDelete: vi.fn(),
};

describe('TodoList', () => {
  it('should render a TodoItem for each todo', () => {
    render(<TodoList todos={[todo1, todo2]} {...defaultProps} />);

    expect(screen.getByText('Buy milk')).toBeInTheDocument();
    expect(screen.getByText('Walk dog')).toBeInTheDocument();
  });

  it('should display an empty state message when no todos exist', () => {
    render(<TodoList todos={[]} {...defaultProps} />);

    expect(screen.getByText(/no todos yet/i)).toBeInTheDocument();
  });

  it('should not show the empty state when todos exist', () => {
    render(<TodoList todos={[todo1]} {...defaultProps} />);

    expect(screen.queryByText(/no todos yet/i)).not.toBeInTheDocument();
  });

  it('should display an error banner when an error string is passed', () => {
    render(<TodoList todos={[]} error="Failed to load todos" {...defaultProps} />);

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Failed to load todos')).toBeInTheDocument();
  });

  it('should not display an error banner when no error is passed', () => {
    render(<TodoList todos={[todo1]} {...defaultProps} />);

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('should transition to empty state after the last todo is deleted', async () => {
    const onDelete = vi.fn();
    const { rerender } = render(<TodoList todos={[todo1]} onDelete={onDelete} onToggle={vi.fn()} onEdit={vi.fn()} />);

    expect(screen.queryByText(/no todos yet/i)).not.toBeInTheDocument();

    rerender(<TodoList todos={[]} onDelete={onDelete} onToggle={vi.fn()} onEdit={vi.fn()} />);

    expect(screen.getByText(/no todos yet/i)).toBeInTheDocument();
  });
});
