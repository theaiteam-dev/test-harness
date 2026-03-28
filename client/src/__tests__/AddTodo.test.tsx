import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AddTodo } from '../components/AddTodo';

describe('AddTodo', () => {
  it('should render a text input and a submit button', () => {
    render(<AddTodo onAdd={vi.fn()} />);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /add/i })).toBeInTheDocument();
  });

  it('should call onAdd with trimmed title when form is submitted', async () => {
    const onAdd = vi.fn();
    render(<AddTodo onAdd={onAdd} />);

    await userEvent.type(screen.getByRole('textbox'), '  Buy milk  ');
    await userEvent.click(screen.getByRole('button', { name: /add/i }));

    expect(onAdd).toHaveBeenCalledWith('Buy milk');
    expect(onAdd).toHaveBeenCalledTimes(1);
  });

  it('should show a validation error and not call onAdd when input is empty', async () => {
    const onAdd = vi.fn();
    render(<AddTodo onAdd={onAdd} />);

    await userEvent.click(screen.getByRole('button', { name: /add/i }));

    expect(onAdd).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('should show a validation error and not call onAdd when input is whitespace-only', async () => {
    const onAdd = vi.fn();
    render(<AddTodo onAdd={onAdd} />);

    await userEvent.type(screen.getByRole('textbox'), '   ');
    await userEvent.click(screen.getByRole('button', { name: /add/i }));

    expect(onAdd).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('should clear the input after successful submission', async () => {
    const onAdd = vi.fn();
    render(<AddTodo onAdd={onAdd} />);

    const input = screen.getByRole('textbox');
    await userEvent.type(input, 'Buy milk');
    await userEvent.click(screen.getByRole('button', { name: /add/i }));

    expect(input).toHaveValue('');
  });

  it('should disable the submit button while loading', () => {
    render(<AddTodo onAdd={vi.fn()} loading={true} />);
    expect(screen.getByRole('button', { name: /add/i })).toBeDisabled();
  });
});
