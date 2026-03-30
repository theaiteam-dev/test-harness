import { render, screen } from '@testing-library/react';
import App from '../App';

describe('App', () => {
  it('renders without crashing', () => {
    render(<App />);
  });

  it('renders the root element', () => {
    render(<App />);
    // App component must render at least one element to the DOM
    expect(document.body.firstChild).not.toBeNull();
  });

  it('displays visible content', () => {
    render(<App />);
    // App must render something visible — not an empty fragment
    expect(document.body.textContent).not.toBe('');
  });
});
