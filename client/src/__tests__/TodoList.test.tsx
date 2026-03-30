import { render, screen } from '@testing-library/react';
import { vi, describe, it, expect } from 'vitest';
import TodoList from '../components/TodoList';

vi.mock('../components/TodoItem', () => ({
  default: ({ todo }: { todo: { id: string; title: string } }) => <li>{todo.title}</li>,
}));

const todos = [
  { id: '1', title: 'Buy milk', completed: false, createdAt: '2026-03-30T00:00:00Z' },
  { id: '2', title: 'Walk dog', completed: true, createdAt: '2026-03-30T00:00:00Z' },
];

const noop = vi.fn();

describe('TodoList', () => {
  it('renders each todo in a semantic list', () => {
    render(<TodoList todos={todos} loading={false} error={null} onUpdate={noop} onDelete={noop} />);
    expect(screen.getByRole('list')).toBeInTheDocument();
    expect(screen.getByText('Buy milk')).toBeInTheDocument();
    expect(screen.getByText('Walk dog')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  it('shows loading indicator while loading=true', () => {
    render(<TodoList todos={[]} loading={true} error={null} onUpdate={noop} onDelete={noop} />);
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('shows empty state message when todos array is empty', () => {
    render(<TodoList todos={[]} loading={false} error={null} onUpdate={noop} onDelete={noop} />);
    expect(screen.getByText(/no todos/i)).toBeInTheDocument();
  });

  it('shows error banner with role=alert when error prop is set', () => {
    render(<TodoList todos={[]} loading={false} error="Failed to connect" onUpdate={noop} onDelete={noop} />);
    const alert = screen.getByRole('alert');
    expect(alert).toBeInTheDocument();
    expect(alert).toHaveTextContent(/failed to connect/i);
  });
});
