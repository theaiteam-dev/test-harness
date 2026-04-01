import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import App from '../App';
import * as todoApi from '../api/todoApi';
import type { Todo } from '../types/todo';

vi.mock('../api/todoApi');

const TODO_1: Todo = { id: '1', title: 'Buy milk', completed: false, createdAt: '2026-04-01T00:00:00.000Z' };
const TODO_2: Todo = { id: '2', title: 'Walk dog', completed: true, createdAt: '2026-04-01T01:00:00.000Z' };

beforeEach(() => {
  vi.mocked(todoApi.fetchTodos).mockResolvedValue([TODO_1, TODO_2]);
  vi.mocked(todoApi.createTodo).mockResolvedValue({ id: '3', title: 'New todo', completed: false, createdAt: '2026-04-01T02:00:00.000Z' });
  vi.mocked(todoApi.updateTodo).mockResolvedValue({ ...TODO_1, completed: true });
  vi.mocked(todoApi.deleteTodo).mockResolvedValue(undefined);
});

describe('App — initial load', () => {
  it('shows a loading indicator while the initial fetch is in flight', () => {
    vi.mocked(todoApi.fetchTodos).mockReturnValue(new Promise(() => {}));
    render(<App />);
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('renders todos in a semantic list after a successful fetch', async () => {
    render(<App />);
    const list = await screen.findByRole('list');
    expect(list.tagName).toBe('UL');
    const items = within(list).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(screen.getByText('Buy milk')).toBeInTheDocument();
    expect(screen.getByText('Walk dog')).toBeInTheDocument();
  });

  it('shows an empty-state message when the API returns no todos', async () => {
    vi.mocked(todoApi.fetchTodos).mockResolvedValue([]);
    render(<App />);
    await waitFor(() => {
      expect(screen.getByText(/no todos yet/i)).toBeInTheDocument();
    });
  });

  it('shows a connection error when the initial fetch fails', async () => {
    vi.mocked(todoApi.fetchTodos).mockRejectedValue(new Error('Connection failed'));
    render(<App />);
    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
  });

  it('does not produce a stale-setState warning when unmounted during an in-flight fetch', async () => {
    const consoleSpy = vi.spyOn(console, 'error');
    let resolve!: (todos: Todo[]) => void;
    vi.mocked(todoApi.fetchTodos).mockReturnValue(new Promise(r => { resolve = r; }));

    const { unmount } = render(<App />);
    unmount();
    resolve([TODO_1]);

    await new Promise(r => setTimeout(r, 50));
    expect(consoleSpy).not.toHaveBeenCalledWith(
      expect.stringContaining('unmounted component'),
    );
  });
});

describe('App — semantic markup', () => {
  it('has a visible h1 heading', async () => {
    render(<App />);
    await screen.findByRole('heading', { level: 1 });
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
  });
});

describe('App — create todo', () => {
  it('appends the new todo to the list without refetching', async () => {
    const newTodo: Todo = { id: '3', title: 'New todo', completed: false, createdAt: '2026-04-01T02:00:00.000Z' };
    vi.mocked(todoApi.createTodo).mockResolvedValue(newTodo);

    render(<App />);
    await screen.findByRole('list');

    await userEvent.type(screen.getByRole('textbox'), 'New todo');
    await userEvent.click(screen.getByRole('button', { name: /add todo/i }));

    await waitFor(() => expect(screen.getByText('New todo')).toBeInTheDocument());
    expect(todoApi.fetchTodos).toHaveBeenCalledTimes(1);
  });

  it('disables the submit button while create is in flight', async () => {
    vi.mocked(todoApi.createTodo).mockReturnValue(new Promise(() => {}));

    render(<App />);
    await screen.findByRole('list');

    await userEvent.type(screen.getByRole('textbox'), 'Pending todo');
    await userEvent.click(screen.getByRole('button', { name: /add todo/i }));

    expect(screen.getByRole('button', { name: /add todo/i })).toBeDisabled();
  });

  it('shows ErrorBanner when createTodo fails', async () => {
    vi.mocked(todoApi.createTodo).mockRejectedValue(new Error('Create failed'));

    render(<App />);
    await screen.findByRole('list');

    await userEvent.type(screen.getByRole('textbox'), 'Bad todo');
    await userEvent.click(screen.getByRole('button', { name: /add todo/i }));

    await waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument());
  });
});

describe('App — toggle todo', () => {
  it('updates the completed state in the list', async () => {
    vi.mocked(todoApi.updateTodo).mockResolvedValue({ ...TODO_1, completed: true });

    render(<App />);
    await screen.findByRole('list');

    const checkbox = screen.getByRole('checkbox', { name: 'Buy milk' });
    expect(checkbox).not.toBeChecked();
    await userEvent.click(checkbox);

    await waitFor(() => {
      expect(screen.getByRole('checkbox', { name: 'Buy milk' })).toBeChecked();
    });
  });

  it('reverts completed state and shows ErrorBanner when toggle fails', async () => {
    vi.mocked(todoApi.updateTodo).mockRejectedValue(new Error('Toggle failed'));

    render(<App />);
    await screen.findByRole('list');

    const checkbox = screen.getByRole('checkbox', { name: 'Buy milk' });
    await userEvent.click(checkbox);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.getByRole('checkbox', { name: 'Buy milk' })).not.toBeChecked();
    });
  });
});

describe('App — delete todo', () => {
  it('removes the todo from the list', async () => {
    render(<App />);
    await screen.findByRole('list');

    await userEvent.click(screen.getByRole('button', { name: /delete todo: buy milk/i }));
    await userEvent.click(screen.getByRole('button', { name: /confirm/i }));

    await waitFor(() => {
      expect(screen.queryByText('Buy milk')).not.toBeInTheDocument();
    });
  });

  it('transitions to empty state when the last todo is deleted', async () => {
    vi.mocked(todoApi.fetchTodos).mockResolvedValue([TODO_1]);

    render(<App />);
    await screen.findByRole('list');

    await userEvent.click(screen.getByRole('button', { name: /delete todo: buy milk/i }));
    await userEvent.click(screen.getByRole('button', { name: /confirm/i }));

    await waitFor(() => {
      expect(screen.getByText(/no todos yet/i)).toBeInTheDocument();
    });
  });

  it('keeps the todo in the list and shows ErrorBanner when deleteTodo fails', async () => {
    vi.mocked(todoApi.deleteTodo).mockRejectedValue(new Error('Delete failed'));

    render(<App />);
    await screen.findByRole('list');

    await userEvent.click(screen.getByRole('button', { name: /delete todo: buy milk/i }));
    await userEvent.click(screen.getByRole('button', { name: /confirm/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.getByText('Buy milk')).toBeInTheDocument();
    });
  });
});

describe('App — edit todo', () => {
  it('displays the updated title in the list after a successful edit', async () => {
    vi.mocked(todoApi.updateTodo).mockResolvedValue({ ...TODO_1, title: 'Buy oat milk' });

    render(<App />);
    await screen.findByRole('list');

    await userEvent.dblClick(screen.getByText('Buy milk'));
    const editInput = screen.getByDisplayValue('Buy milk');
    await userEvent.clear(editInput);
    await userEvent.type(editInput, 'Buy oat milk{Enter}');

    await waitFor(() => {
      expect(screen.getByText('Buy oat milk')).toBeInTheDocument();
    });
  });

  it('reverts the title and shows ErrorBanner when editTodo fails', async () => {
    vi.mocked(todoApi.updateTodo).mockRejectedValue(new Error('Edit failed'));

    render(<App />);
    await screen.findByRole('list');

    await userEvent.dblClick(screen.getByText('Buy milk'));
    const editInput = screen.getByDisplayValue('Buy milk');
    await userEvent.clear(editInput);
    await userEvent.type(editInput, 'Bad title{Enter}');

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.getByText('Buy milk')).toBeInTheDocument();
    });
  });
});
