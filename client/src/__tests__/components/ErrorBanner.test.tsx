import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import ErrorBanner from '../../components/ErrorBanner';

describe('ErrorBanner', () => {
  describe('when rendered with a non-empty message', () => {
    it('displays the error text visibly', () => {
      render(<ErrorBanner message="Something went wrong" onDismiss={() => {}} />);
      expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    });

    it('uses role="alert" for screen reader announcement', () => {
      render(<ErrorBanner message="API error occurred" onDismiss={() => {}} />);
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });

    it('renders a dismiss button with accessible label', () => {
      render(<ErrorBanner message="API error occurred" onDismiss={() => {}} />);
      expect(screen.getByRole('button', { name: /dismiss error/i })).toBeInTheDocument();
    });

    it('calls onDismiss when the dismiss button is clicked', async () => {
      const onDismiss = vi.fn();
      render(<ErrorBanner message="API error occurred" onDismiss={onDismiss} />);
      await userEvent.click(screen.getByRole('button', { name: /dismiss error/i }));
      expect(onDismiss).toHaveBeenCalledTimes(1);
    });
  });

  describe('when rendered with null or empty message', () => {
    it('renders nothing when message is null', () => {
      const { container } = render(<ErrorBanner message={null} onDismiss={() => {}} />);
      expect(container).toBeEmptyDOMElement();
    });

    it('renders nothing when message is empty string', () => {
      const { container } = render(<ErrorBanner message="" onDismiss={() => {}} />);
      expect(container).toBeEmptyDOMElement();
    });
  });
});
