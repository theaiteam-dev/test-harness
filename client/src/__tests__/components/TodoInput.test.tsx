import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import TodoInput from '../../components/TodoInput';

describe('TodoInput', () => {
  const onSubmit = vi.fn();

  beforeEach(() => {
    onSubmit.mockReset();
    onSubmit.mockResolvedValue(undefined);
  });

  it('renders a labeled text input and a submit button', () => {
    render(<TodoInput onSubmit={onSubmit} />);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /add todo/i })).toBeInTheDocument();
  });

  it('calls onSubmit with the trimmed title when submitted with valid text', async () => {
    render(<TodoInput onSubmit={onSubmit} />);
    await userEvent.type(screen.getByRole('textbox'), '  Buy milk  ');
    await userEvent.click(screen.getByRole('button', { name: /add todo/i }));
    expect(onSubmit).toHaveBeenCalledWith('Buy milk');
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('clears the input after successful submission', async () => {
    render(<TodoInput onSubmit={onSubmit} />);
    const input = screen.getByRole('textbox');
    await userEvent.type(input, 'Buy milk');
    await userEvent.click(screen.getByRole('button', { name: /add todo/i }));
    expect(input).toHaveValue('');
  });

  it('shows a validation error and does not call onSubmit when input is empty', async () => {
    render(<TodoInput onSubmit={onSubmit} />);
    await userEvent.click(screen.getByRole('button', { name: /add todo/i }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('shows a validation error and does not call onSubmit when input is whitespace only', async () => {
    render(<TodoInput onSubmit={onSubmit} />);
    await userEvent.type(screen.getByRole('textbox'), '   ');
    await userEvent.click(screen.getByRole('button', { name: /add todo/i }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('associates the validation error with the input via aria-describedby', async () => {
    render(<TodoInput onSubmit={onSubmit} />);
    await userEvent.click(screen.getByRole('button', { name: /add todo/i }));
    const error = screen.getByRole('alert');
    const input = screen.getByRole('textbox');
    expect(error).toHaveAttribute('id');
    expect(input).toHaveAttribute('aria-describedby', error.getAttribute('id'));
  });

  it('submits the form when Enter is pressed in the input', async () => {
    render(<TodoInput onSubmit={onSubmit} />);
    await userEvent.type(screen.getByRole('textbox'), 'Buy eggs{Enter}');
    expect(onSubmit).toHaveBeenCalledWith('Buy eggs');
  });
});
