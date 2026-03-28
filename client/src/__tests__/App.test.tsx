import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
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
    const input = screen.getByRole('textbox', { name: /edit buy milk/i });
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

/* ------------------------------------------------------------------
 * Integration tests — real useTodos hook with mocked global fetch
 * ----------------------------------------------------------------*/
describe('App integration', () => {
  const realModule = vi.importActual<typeof import('../hooks/useTodos')>('../hooks/useTodos');

  const fakeTodo: Todo = {
    id: '10',
    title: 'Integration todo',
    completed: false,
    createdAt: '2026-03-28T12:00:00.000Z',
  };

  const fakeTodo2: Todo = {
    id: '11',
    title: 'Second todo',
    completed: true,
    createdAt: '2026-03-28T13:00:00.000Z',
  };

  function mockFetchResponses(...responses: Array<{ ok: boolean; status?: number; body?: unknown }>) {
    const queue = [...responses];
    return vi.fn(async (_url: string, _opts?: RequestInit) => {
      const next = queue.shift();
      if (!next) {
        return {
          ok: true,
          status: 200,
          json: async () => ({}),
        } as unknown as Response;
      }
      if (!next.ok) {
        return {
          ok: false,
          status: next.status ?? 500,
          json: async () => ({ message: next.body ?? `HTTP ${next.status ?? 500}` }),
        } as unknown as Response;
      }
      return {
        ok: true,
        status: next.status ?? 200,
        json: async () => next.body,
      } as unknown as Response;
    });
  }

  beforeEach(async () => {
    const actual = await realModule;
    vi.mocked(useTodos).mockImplementation(actual.useTodos);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders todos from the API on mount', async () => {
    const fetchMock = mockFetchResponses({ ok: true, body: [fakeTodo, fakeTodo2] });
    vi.stubGlobal('fetch', fetchMock);

    render(<App />);

    expect(screen.getByRole('status')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Integration todo')).toBeInTheDocument();
    });
    expect(screen.getByText('Second todo')).toBeInTheDocument();

    expect(fetchMock).toHaveBeenCalledWith('/api/todos', expect.objectContaining({ signal: expect.any(AbortSignal) }));
  });

  it('adding a todo calls POST and the new todo appears in the list', async () => {
    const newTodo: Todo = { id: '20', title: 'Brand new', completed: false, createdAt: '2026-03-28T14:00:00.000Z' };

    const fetchMock = mockFetchResponses(
      { ok: true, body: [fakeTodo] },       // GET /api/todos on mount
      { ok: true, body: newTodo },           // POST /api/todos
    );
    vi.stubGlobal('fetch', fetchMock);

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Integration todo')).toBeInTheDocument();
    });

    const user = userEvent.setup();
    await user.type(screen.getByRole('textbox'), 'Brand new');
    await user.click(screen.getByRole('button', { name: /add/i }));

    await waitFor(() => {
      expect(screen.getByText('Brand new')).toBeInTheDocument();
    });

    // Verify the POST call
    const postCall = fetchMock.mock.calls.find(
      ([, opts]: [string, RequestInit | undefined]) => opts?.method === 'POST'
    );
    expect(postCall).toBeDefined();
    expect(postCall![0]).toBe('/api/todos');
    expect(JSON.parse((postCall![1] as RequestInit).body as string)).toEqual({ title: 'Brand new' });
  });

  it('delete confirmation flow: Cancel does NOT call DELETE, Confirm removes the todo', async () => {
    const fetchMock = mockFetchResponses(
      { ok: true, body: [fakeTodo] },        // GET /api/todos on mount
      { ok: true, body: undefined },          // DELETE /api/todos/10 (used on confirm)
    );
    vi.stubGlobal('fetch', fetchMock);

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Integration todo')).toBeInTheDocument();
    });

    const user = userEvent.setup();

    // Step 1: Click Delete — confirmation UI should appear
    await user.click(screen.getByRole('button', { name: /delete/i }));
    expect(screen.getByText('Are you sure?')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /confirm/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();

    // Step 2: Click Cancel — no DELETE call made, todo still visible, confirmation dismissed
    await user.click(screen.getByRole('button', { name: /cancel/i }));
    expect(screen.queryByText('Are you sure?')).not.toBeInTheDocument();
    expect(screen.getByText('Integration todo')).toBeInTheDocument();

    // Verify no DELETE call was made so far (only the initial GET)
    const deleteCallsBefore = fetchMock.mock.calls.filter(
      ([, opts]: [string, RequestInit | undefined]) => opts?.method === 'DELETE'
    );
    expect(deleteCallsBefore).toHaveLength(0);

    // Step 3: Click Delete again, then Confirm — DELETE is called, todo disappears
    await user.click(screen.getByRole('button', { name: /delete/i }));
    expect(screen.getByText('Are you sure?')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /confirm/i }));

    await waitFor(() => {
      expect(screen.queryByText('Integration todo')).not.toBeInTheDocument();
    });

    // Verify DELETE was called
    const deleteCallsAfter = fetchMock.mock.calls.filter(
      ([, opts]: [string, RequestInit | undefined]) => opts?.method === 'DELETE'
    );
    expect(deleteCallsAfter).toHaveLength(1);
    expect(deleteCallsAfter[0][0]).toBe('/api/todos/10');
  });

  it('displays an error banner when fetch fails on mount', async () => {
    const fetchMock = mockFetchResponses(
      { ok: false, status: 500, body: 'Internal Server Error' },
    );
    vi.stubGlobal('fetch', fetchMock);

    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
    expect(screen.getByText('Internal Server Error')).toBeInTheDocument();
  });
});
