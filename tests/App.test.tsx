import React from 'react';
import { render, screen } from '@testing-library/react';
import App from '../src/App';
import { AppConfig } from '../src/types';

// Mock the UniversalBooking component
jest.mock('../src/UniversalBooking', () => {
  return function MockUniversalBooking() {
    return <div data-testid="universal-booking">Mocked Universal Booking Component</div>;
});

// Mock config for testing
const mockConfig: AppConfig = {
  "vertical": "class",
  "branding": {
    "name": "Motion Studio",
    "theme": {
      "primary": "#0EA5E9",
      "background": "#ffffff",
      "text": "#111827"
    }
  },
  "catalog": [
    {
      "id": "yoga101",
      "type": "class",
      "name": "Yoga 101",
      "durationMinutes": 60,
      "price": 15,
      "seatsTotal": 20
    },
    {
      "id": "pilates",
      "type": "class",
      "name": "Pilates Basics",
      "durationMinutes": 60,
      "price": 18,
      "seatsTotal": 15
    }
  ],
  "copy": {
    "cta": "Join class",
    "sessionLabel": "Select a session",
    "seatsLeftLabel": "seats left"
  },
  "layout": {
    "flow": [
      "session"
    ],
  },
  "availability": {
    "endpoint": "/api/sessions",
    "queryMap": {
      "classId": "classId",
      "start": "start",
      "end": "end"
    }
  },
  "booking": {
    "endpoint": "/api/book"
  }
}

describe('App', () => {
  it('includes skip navigation link for accessibility', () => {
    render(<App config={mockConfig} />);

    // Check for main container
    const mainContainer = screen.getByRole('main');
    expect(mainContainer).toBeInTheDocument();
    expect(mainContainer).toHaveClass('app');
  });
  it('renders the header with correct structure', () => {
    render(<App config={mockConfig} />);

    const skipLink = screen.getByRole('link', { name: /skip to main content/i });
    expect(skipLink).toBeInTheDocument();
    expect(skipLink).toHaveAttribute('href', '#main-content');
    expect(skipLink).toHaveClass('skip-link');
  });

  it('renders the UniversalBooking component', () => {
    render(<App config={mockConfig} />);

    const header = screen.getByRole('banner');
    expect(header).toBeInTheDocument();
    
    const heading = screen.getByRole('heading', { level: 1 });
  it('has proper accessibility landmarks', () => {
    render(<App config={mockConfig} />);

  it('renders the UniversalBooking component', () => {
    render(<App config={mockConfig} />);

    const bookingComponent = screen.getByTestId('universal-booking');
    expect(bookingComponent).toBeInTheDocument();
  });

  it('has proper accessibility landmarks', () => {
    render(<App config={mockConfig} />);
  it('applies correct CSS classes', () => {
    render(<App config={mockConfig} />);
    expect(screen.getByRole('banner')).toBeInTheDocument();
    
    // Check for main content area
    const main = screen.getByRole('main');
    expect(main).toBeInTheDocument();
    expect(main).toHaveAttribute('id', 'main-content');
  });

  it('renders without errors', () => {
    // This test ensures the component mounts without throwing
    expect(() => render(<App config={mockConfig} />)).not.toThrow();
    const appContainer = screen.getByRole('main');
    expect(appContainer).toHaveClass('app');
  it('contains all required semantic elements', () => {
    render(<App config={mockConfig} />);
    expect(header).toHaveClass('app-header');
  });

  it('renders without errors', () => {
    // This test ensures the component mounts without throwing
    expect(() => render(<App config={mockConfig} />)).not.toThrow();
  });

  it('contains all required semantic elements', () => {
    render(<App config={mockConfig} />);

    // Verify semantic structure
    expect(screen.getByRole('banner')).toBeInTheDocument(); // header
    expect(screen.getByRole('main')).toBeInTheDocument();   // main
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument(); // h1
  });
});