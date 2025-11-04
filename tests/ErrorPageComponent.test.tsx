import React from 'react';
import { render, screen } from '@testing-library/react';
import ErrorPageComponent from '../src/ErrorPageComponent';

describe('ErrorPageComponent', () => {
  const defaultProps = {
    title: 'Test Error Title',
    message: 'Test error message'
  };

  it('renders title and message correctly', () => {
    render(<ErrorPageComponent {...defaultProps} />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Test Error Title');
    expect(screen.getByText('Test error message')).toBeInTheDocument();
  });

  it('renders custom actions when provided', () => {
    const customActions = (
      <div>
        <button>Custom Action 1</button>
        <button>Custom Action 2</button>
      </div>
    );

    render(<ErrorPageComponent {...defaultProps} customActions={customActions} />);

    expect(screen.getByRole('button', { name: 'Custom Action 1' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Custom Action 2' })).toBeInTheDocument();
  });

  it('has proper semantic structure with main landmark', () => {
    render(<ErrorPageComponent {...defaultProps} />);

    const mainElement = screen.getByRole('main');
    expect(mainElement).toBeInTheDocument();
    expect(mainElement).toHaveClass('error-page');
  });

  it('has proper accessibility attributes', () => {
    render(<ErrorPageComponent {...defaultProps} />);

    const container = screen.getByRole('main');
    expect(container).toHaveAttribute('aria-labelledby', 'error-title');
    
    const title = screen.getByRole('heading', { level: 1 });
    expect(title).toHaveAttribute('id', 'error-title');
  });

  it('applies correct CSS classes', () => {
    render(<ErrorPageComponent {...defaultProps} />);

    const container = screen.getByRole('main');
    expect(container).toHaveClass('error-page');

    const content = container.firstChild;
    expect(content).toHaveClass('error-content');
  });

  it('renders without custom actions', () => {
    render(<ErrorPageComponent {...defaultProps} />);

    // Should not throw and should render title/message
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Test Error Title');
    expect(screen.getByText('Test error message')).toBeInTheDocument();
  });

  it('handles empty title gracefully', () => {
    render(<ErrorPageComponent title="" message="Test message" />);

    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveTextContent('');
    expect(screen.getByText('Test message')).toBeInTheDocument();
  });

  it('handles empty message gracefully', () => {
    render(<ErrorPageComponent title="Test Title" message="" />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Test Title');
    // Empty message should still render but be empty
    const container = screen.getByRole('main');
    expect(container).toBeInTheDocument();
  });

  it('supports complex custom actions with multiple elements', () => {
    const complexActions = (
      <div>
        <div>
          <button>Primary Action</button>
          <a href="/help">Help Link</a>
        </div>
        <div>
          <span>Additional info</span>
        </div>
      </div>
    );

    render(<ErrorPageComponent {...defaultProps} customActions={complexActions} />);

    expect(screen.getByRole('button', { name: 'Primary Action' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Help Link' })).toBeInTheDocument();
    expect(screen.getByText('Additional info')).toBeInTheDocument();
  });
});