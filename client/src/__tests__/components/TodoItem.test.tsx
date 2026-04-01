import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import TodoItem from '../../components/TodoItem';
import type { Todo } from '../../types/todo';

const baseTodo: Todo = {
  id: 'todo-1',
  title: 'Buy groceries',
  completed: false,
  createdAt: '2026-04-01T00:00:00.000Z',
};

const completedTodo: Todo = { ...baseTodo, completed: true };

function renderItem(todo: Todo = baseTodo, overrides = {}) {
  const props = {
    todo,
    onToggle: vi.fn(),
    onEdit: vi.fn(),
    onDelete: vi.fn(),
    ...overrides,
  };
  const result = render(<TodoItem {...props} />);
  return { ...result, ...props };
}

describe('TodoItem', () => {
  describe('display', () => {
    it('renders the todo title', () => {
      renderItem();
      expect(screen.getByText('Buy groceries')).toBeInTheDocument();
    });

    it('renders checkbox unchecked for incomplete todo', () => {
      renderItem();
      expect(screen.getByRole('checkbox', { name: /Buy groceries/i })).not.toBeChecked();
    });

    it('renders checkbox checked for completed todo', () => {
      renderItem(completedTodo);
      expect(screen.getByRole('checkbox', { name: /Buy groceries/i })).toBeChecked();
    });

    it('delete button has accessible text containing the todo title', () => {
      renderItem();
      expect(screen.getByRole('button', { name: /delete todo: buy groceries/i })).toBeInTheDocument();
    });
  });

  describe('toggle', () => {
    it('calls onToggle with todo id when checkbox is clicked', async () => {
      const { onToggle } = renderItem();
      await userEvent.click(screen.getByRole('checkbox', { name: /Buy groceries/i }));
      expect(onToggle).toHaveBeenCalledWith('todo-1');
    });
  });

  describe('inline edit — activation', () => {
    it('activates edit mode on double-click of the title', async () => {
      renderItem();
      await userEvent.dblClick(screen.getByText('Buy groceries'));
      expect(screen.getByRole('textbox')).toHaveValue('Buy groceries');
    });

    it('activates edit mode when Enter is pressed on the title', async () => {
      renderItem();
      screen.getByText('Buy groceries').focus();
      await userEvent.keyboard('{Enter}');
      expect(screen.getByRole('textbox')).toHaveValue('Buy groceries');
    });

    it('activates edit mode when F2 is pressed on the title', async () => {
      renderItem();
      screen.getByText('Buy groceries').focus();
      await userEvent.keyboard('{F2}');
      expect(screen.getByRole('textbox')).toHaveValue('Buy groceries');
    });
  });

  describe('inline edit — confirm', () => {
    it('calls onEdit with id and new title when Enter is pressed', async () => {
      const { onEdit } = renderItem();
      await userEvent.dblClick(screen.getByText('Buy groceries'));
      const input = screen.getByRole('textbox');
      await userEvent.clear(input);
      await userEvent.type(input, 'Buy milk');
      await userEvent.keyboard('{Enter}');
      expect(onEdit).toHaveBeenCalledWith('todo-1', 'Buy milk');
    });

    it('calls onEdit with id and new title on blur', async () => {
      const { onEdit } = renderItem();
      await userEvent.dblClick(screen.getByText('Buy groceries'));
      const input = screen.getByRole('textbox');
      await userEvent.clear(input);
      await userEvent.type(input, 'Buy milk');
      await userEvent.tab();
      expect(onEdit).toHaveBeenCalledWith('todo-1', 'Buy milk');
    });

    it('exits edit mode after confirming', async () => {
      renderItem();
      await userEvent.dblClick(screen.getByText('Buy groceries'));
      await userEvent.keyboard('{Enter}');
      expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    });
  });

  describe('inline edit — cancel', () => {
    it('reverts to original title on Escape and does not call onEdit', async () => {
      const { onEdit } = renderItem();
      await userEvent.dblClick(screen.getByText('Buy groceries'));
      const input = screen.getByRole('textbox');
      await userEvent.clear(input);
      await userEvent.type(input, 'Something else');
      await userEvent.keyboard('{Escape}');
      expect(onEdit).not.toHaveBeenCalled();
      expect(screen.getByText('Buy groceries')).toBeInTheDocument();
      expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    });
  });

  describe('delete confirmation', () => {
    it('shows Confirm and Cancel buttons after clicking Delete', async () => {
      renderItem();
      await userEvent.click(screen.getByRole('button', { name: /delete todo: buy groceries/i }));
      expect(screen.getByRole('button', { name: /confirm/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /delete todo: buy groceries/i })).not.toBeInTheDocument();
    });

    it('restores the Delete button when Cancel is clicked', async () => {
      renderItem();
      await userEvent.click(screen.getByRole('button', { name: /delete todo: buy groceries/i }));
      await userEvent.click(screen.getByRole('button', { name: /cancel/i }));
      expect(screen.getByRole('button', { name: /delete todo: buy groceries/i })).toBeInTheDocument();
    });

    it('calls onDelete with todo id when Confirm is clicked', async () => {
      const { onDelete } = renderItem();
      await userEvent.click(screen.getByRole('button', { name: /delete todo: buy groceries/i }));
      await userEvent.click(screen.getByRole('button', { name: /confirm/i }));
      expect(onDelete).toHaveBeenCalledWith('todo-1');
    });

    it('does not call window.confirm', async () => {
      const confirmSpy = vi.spyOn(window, 'confirm');
      renderItem();
      await userEvent.click(screen.getByRole('button', { name: /delete todo: buy groceries/i }));
      expect(confirmSpy).not.toHaveBeenCalled();
      confirmSpy.mockRestore();
    });
  });
});
