import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App.tsx';

describe('Frontend Initial Mount Assertions', () => {
  it('renders application brand title', () => {
    render(<App />);
    const headerElement = screen.getByText(/Expense Tracker Pro/i);
    expect(headerElement).toBeInTheDocument();
  });
});
