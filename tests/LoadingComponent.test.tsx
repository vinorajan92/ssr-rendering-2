import React from 'react';
import { render, screen } from '@testing-library/react';
import LoadingComponent from '../src/LoadingComponent';

jest.mock('../src/Loading.css', () => ({}));

describe('LoadingComponent', () => {
  it('renders with default props', () => {
    render(<LoadingComponent />);
    
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('renders custom message', () => {
    render(<LoadingComponent message="Please wait..." />);
    
    expect(screen.getByText('Please wait...')).toBeInTheDocument();
  });

  it('hides message when showMessage is false', () => {
    render(<LoadingComponent message="Test message" showMessage={false} />);
    
    expect(screen.queryByText('Test message')).not.toBeInTheDocument();
  });

  it('applies correct variant classes', () => {
    const { rerender } = render(<LoadingComponent variant="dots" />);
    expect(document.querySelector('.loading-dots')).toBeInTheDocument();
    
    rerender(<LoadingComponent variant="pulse" />);
    expect(document.querySelector('.loading-pulse')).toBeInTheDocument();
    
    rerender(<LoadingComponent variant="bars" />);
    expect(document.querySelector('.loading-bars')).toBeInTheDocument();
    
    rerender(<LoadingComponent variant="spinner" />);
    expect(document.querySelector('.loading-spinner')).toBeInTheDocument();
  });

  it('applies correct size classes', () => {
    const { rerender } = render(<LoadingComponent size="small" />);
    expect(document.querySelector('.small')).toBeInTheDocument();
    
    rerender(<LoadingComponent size="medium" />);
    expect(document.querySelector('.medium')).toBeInTheDocument();
    
    rerender(<LoadingComponent size="large" />);
    expect(document.querySelector('.large')).toBeInTheDocument();
  });

  it('renders as overlay when specified', () => {
    render(<LoadingComponent overlay={true} />);
    
    expect(document.querySelector('.overlay')).toBeInTheDocument();
    expect(document.querySelector('.fullpage')).not.toBeInTheDocument();
  });

  it('has proper accessibility attributes', () => {
    render(<LoadingComponent message="Custom loading" />);
    
    const container = screen.getByRole('status');
    expect(container).toHaveAttribute('aria-live', 'polite');
    expect(container).toHaveAttribute('aria-label', 'Custom loading');
  });

  it('hides decorative elements from screen readers', () => {
    render(<LoadingComponent />);
    
    const animation = document.querySelector('.loading-animation');
    expect(animation).toHaveAttribute('aria-hidden', 'true');
    
    const background = document.querySelector('.loading-background');
    expect(background).toHaveAttribute('aria-hidden', 'true');
  });

  it('associates loading message with proper id', () => {
    render(<LoadingComponent message="Loading data..." />);
    
    const message = screen.getByText('Loading data...');
    expect(message).toHaveAttribute('id', 'loading-message');
  });
});