import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import UniversalBooking from '../src/UniversalBooking';
import type { UniversalBookingProps } from '../src/types';

// Mock CSS imports
jest.mock('../src/UniversalBooking.css', () => ({}));
jest.mock('../src/accessibility.css', () => ({}));

// Mock fetch
const mockFetch = jest.fn();
global.fetch = mockFetch;

// Sample config for salon booking
const mockSalonConfig: UniversalBookingProps['config'] = {
  vertical: 'salon',
  branding: {
    name: 'Test Salon',
    theme: {
      primary: '#6E56CF',
      text: '#111827',
      background: '#ffffff'
    }
  },
  catalog: [
    {
      id: 'service-1',
      name: 'Haircut',
      price: 30,
      durationMinutes: 45,
      type: 'service'
    },
    {
      id: 'service-2',
      name: 'Hair Color',
      price: 70,
      durationMinutes: 90,
      type: 'service'
    }
  ],
  resources: [
    {
      id: 'provider-1',
      name: 'Alice Johnson',
      type: 'provider'
    },
    {
      id: 'provider-2',
      name: 'Bob Smith',
      type: 'provider'
    }
  ],
  layout: {
    flow: ['service', 'provider', 'timeslot']
  },
  copy: {
    servicesLabel: 'Choose a service',
    providersLabel: 'Choose your stylist',
    timeLabel: 'Pick a time',
    cta: 'Book Appointment'
  },
  availability: {
    endpoint: 'http://localhost:5050/api/availability',
    queryMap: {
      serviceId: 'serviceId',
      providerId: 'providerId'
    }
  },
  booking: {
    endpoint: 'http://localhost:5050/api/book'
  }
};

// Sample timeslot data
const mockTimeslots = [
  {
    start: '2024-01-15T10:00:00Z',
    end: '2024-01-15T10:45:00Z',
    available: true,
    capacityRemaining: 1
  },
  {
    start: '2024-01-15T11:00:00Z',
    end: '2024-01-15T11:45:00Z',
    available: true,
    capacityRemaining: 1
  },
  {
    start: '2024-01-15T12:00:00Z',
    end: '2024-01-15T12:45:00Z',
    available: false,
    capacityRemaining: 0
  }
];

describe('UniversalBooking Component', () => {
  const user = userEvent.setup();

  beforeEach(() => {
    mockFetch.mockClear();
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Initial Render', () => {
    it('renders the salon name correctly', () => {
      render(<UniversalBooking config={mockSalonConfig} />);
      expect(screen.getByText('Test Salon')).toBeInTheDocument();
    });

    it('renders the service selection step initially', () => {
      render(<UniversalBooking config={mockSalonConfig} />);
      expect(screen.getByText('Choose a service')).toBeInTheDocument();
      expect(screen.getByText('Haircut')).toBeInTheDocument();
      expect(screen.getByText('Hair Color')).toBeInTheDocument();
    });

    it('displays progress indicators for multi-step flow', () => {
      render(<UniversalBooking config={mockSalonConfig} />);
      expect(screen.getByLabelText('Booking progress')).toBeInTheDocument();
      expect(screen.getByText('Choose a service')).toBeInTheDocument();
      expect(screen.getByText('Choose your stylist')).toBeInTheDocument();
      expect(screen.getByText('Pick a time')).toBeInTheDocument();
    });

    it('applies custom CSS variables from branding', () => {
      const { container } = render(<UniversalBooking config={mockSalonConfig} />);
      const mainElement = container.querySelector('.universal-booking');
      
      expect(mainElement).toHaveStyle({
        '--primary-color': '#6E56CF',
        '--text-color': '#111827',
        '--background-color': '#ffffff'
      });
    });
  });

  describe('Service Selection', () => {
    it('allows selecting a service', async () => {
      render(<UniversalBooking config={mockSalonConfig} />);
      
      const haircutService = screen.getByRole('radio', { name: /Haircut.*45 minutes.*\$30/ });
      await user.click(haircutService);
      
      expect(haircutService).toHaveAttribute('aria-checked', 'true');
    });

    it('displays service details correctly', () => {
      render(<UniversalBooking config={mockSalonConfig} />);
      
      expect(screen.getByText('45 min')).toBeInTheDocument();
      expect(screen.getByText('$30')).toBeInTheDocument();
      expect(screen.getByText('90 min')).toBeInTheDocument();
      expect(screen.getByText('$70')).toBeInTheDocument();
    });

    it('enables next button after service selection', async () => {
      render(<UniversalBooking config={mockSalonConfig} />);
      
      const nextButton = screen.getByRole('button', { name: /proceed to next step/i });
      expect(nextButton).toBeDisabled();
      
      const haircutService = screen.getByRole('radio', { name: /Haircut/ });
      await user.click(haircutService);
      
      expect(nextButton).toBeEnabled();
    });
  });

  describe('Provider Selection', () => {
    it('advances to provider selection after service selection', async () => {
      render(<UniversalBooking config={mockSalonConfig} />);
      
      // Select service
      const haircutService = screen.getByRole('radio', { name: /Haircut/ });
      await user.click(haircutService);
      
      // Click next
      const nextButton = screen.getByRole('button', { name: /proceed to next step/i });
      await user.click(nextButton);
      
      await waitFor(() => {
        expect(screen.getByText('Choose your stylist')).toBeInTheDocument();
        expect(screen.getByText('Alice Johnson')).toBeInTheDocument();
        expect(screen.getByText('Bob Smith')).toBeInTheDocument();
      });
    });

    it('displays selected service in summary', async () => {
      render(<UniversalBooking config={mockSalonConfig} />);
      
      // Select service and advance
      const haircutService = screen.getByRole('radio', { name: /Haircut/ });
      await user.click(haircutService);
      
      const nextButton = screen.getByRole('button', { name: /proceed to next step/i });
      await user.click(nextButton);
      
      await waitFor(() => {
        expect(screen.getByText('Selected: Haircut ($30)')).toBeInTheDocument();
      });
    });

    it('allows selecting a provider', async () => {
      render(<UniversalBooking config={mockSalonConfig} />);
      
      // Navigate to provider step
      const haircutService = screen.getByRole('radio', { name: /Haircut/ });
      await user.click(haircutService);
      
      const nextButton = screen.getByRole('button', { name: /proceed to next step/i });
      await user.click(nextButton);
      
      await waitFor(async () => {
        const aliceProvider = screen.getByRole('radio', { name: /Provider: Alice Johnson/ });
        await user.click(aliceProvider);
        expect(aliceProvider).toHaveAttribute('aria-checked', 'true');
      });
    });
  });

  describe('Timeslot Selection', () => {
    beforeEach(() => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ slots: mockTimeslots })
      });
    });

    it('fetches availability when reaching timeslot step', async () => {
      render(<UniversalBooking config={mockSalonConfig} />);
      
      // Navigate through steps
      const haircutService = screen.getByRole('radio', { name: /Haircut/ });
      await user.click(haircutService);
      
      let nextButton = screen.getByRole('button', { name: /proceed to next step/i });
      await user.click(nextButton);
      
      await waitFor(async () => {
        const aliceProvider = screen.getByRole('radio', { name: /Provider: Alice Johnson/ });
        await user.click(aliceProvider);
      });
      
      nextButton = screen.getByRole('button', { name: /proceed to next step/i });
      await user.click(nextButton);
      
      await waitFor(() => {
        expect(mockFetch).toHaveBeenCalledWith(
          expect.stringContaining('serviceId=service-1&providerId=provider-1')
        );
      });
    });

    it('displays available timeslots', async () => {
      render(<UniversalBooking config={mockSalonConfig} />);
      
      // Navigate to timeslot step
      const haircutService = screen.getByRole('radio', { name: /Haircut/ });
      await user.click(haircutService);
      
      let nextButton = screen.getByRole('button', { name: /proceed to next step/i });
      await user.click(nextButton);
      
      await waitFor(async () => {
        const aliceProvider = screen.getByRole('radio', { name: /Provider: Alice Johnson/ });
        await user.click(aliceProvider);
      });
      
      nextButton = screen.getByRole('button', { name: /proceed to next step/i });
      await user.click(nextButton);
      
      await waitFor(() => {
        expect(screen.getByText('Pick a time')).toBeInTheDocument();
        expect(screen.getByText(/10:00 AM/)).toBeInTheDocument();
        expect(screen.getByText(/11:00 AM/)).toBeInTheDocument();
      });
    });

    it('marks unavailable slots correctly', async () => {
      render(<UniversalBooking config={mockSalonConfig} />);
      
      // Navigate to timeslot step
      const haircutService = screen.getByRole('radio', { name: /Haircut/ });
      await user.click(haircutService);
      
      let nextButton = screen.getByRole('button', { name: /proceed to next step/i });
      await user.click(nextButton);
      
      await waitFor(async () => {
        const aliceProvider = screen.getByRole('radio', { name: /Provider: Alice Johnson/ });
        await user.click(aliceProvider);
      });
      
      nextButton = screen.getByRole('button', { name: /proceed to next step/i });
      await user.click(nextButton);
      
      await waitFor(() => {
        const unavailableSlot = screen.getByText('Booked');
        expect(unavailableSlot).toBeInTheDocument();
      });
    });
  });

  describe('Booking Completion', () => {
    beforeEach(() => {
      mockFetch
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ slots: mockTimeslots })
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ bookingId: 'booking-123', status: 'confirmed' })
        });
    });

    it('enables booking button when all selections are made', async () => {
      render(<UniversalBooking config={mockSalonConfig} />);
      
      // Complete all steps
      const haircutService = screen.getByRole('radio', { name: /Haircut/ });
      await user.click(haircutService);
      
      let nextButton = screen.getByRole('button', { name: /proceed to next step/i });
      await user.click(nextButton);
      
      await waitFor(async () => {
        const aliceProvider = screen.getByRole('radio', { name: /Provider: Alice Johnson/ });
        await user.click(aliceProvider);
      });
      
      nextButton = screen.getByRole('button', { name: /proceed to next step/i });
      await user.click(nextButton);
      
      await waitFor(async () => {
        const firstSlot = screen.getByLabelText(/Time slot from 10:00 AM/);
        await user.click(firstSlot);
      });
      
      await waitFor(() => {
        const bookButton = screen.getByRole('button', { name: /complete booking/i });
        expect(bookButton).toBeEnabled();
      });
    });

    it('submits booking with correct data', async () => {
      // Mock window.alert
      const alertSpy = jest.spyOn(window, 'alert').mockImplementation(() => {});
      
      render(<UniversalBooking config={mockSalonConfig} />);
      
      // Complete all steps
      const haircutService = screen.getByRole('radio', { name: /Haircut/ });
      await user.click(haircutService);
      
      let nextButton = screen.getByRole('button', { name: /proceed to next step/i });
      await user.click(nextButton);
      
      await waitFor(async () => {
        const aliceProvider = screen.getByRole('radio', { name: /Provider: Alice Johnson/ });
        await user.click(aliceProvider);
      });
      
      nextButton = screen.getByRole('button', { name: /proceed to next step/i });
      await user.click(nextButton);
      
      await waitFor(async () => {
        const firstSlot = screen.getByLabelText(/Time slot from 10:00 AM/);
        await user.click(firstSlot);
      });
      
      const bookButton = screen.getByRole('button', { name: /complete booking/i });
      await user.click(bookButton);
      
      await waitFor(() => {
        expect(mockFetch).toHaveBeenCalledWith(
          'http://localhost:5050/api/book',
          expect.objectContaining({
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: expect.stringContaining('service-1')
          })
        );
      });
      
      alertSpy.mockRestore();
    });
  });

  describe('Accessibility', () => {
    it('has proper ARIA labels and roles', () => {
      render(<UniversalBooking config={mockSalonConfig} />);
      
      expect(screen.getByRole('main')).toHaveAttribute('aria-label', 'Test Salon booking system');
      expect(screen.getByRole('radiogroup')).toBeInTheDocument();
      expect(screen.getByLabelText('Booking progress')).toBeInTheDocument();
    });

    it('announces step changes to screen readers', async () => {
      render(<UniversalBooking config={mockSalonConfig} />);
      
      const liveRegion = screen.getByLabelText('Step announcements');
      expect(liveRegion).toHaveAttribute('aria-live', 'polite');
      expect(liveRegion).toHaveAttribute('aria-atomic', 'true');
    });

    it('provides keyboard navigation support', async () => {
      render(<UniversalBooking config={mockSalonConfig} />);
      
      const haircutService = screen.getByRole('radio', { name: /Haircut/ });
      
      // Test keyboard activation
      haircutService.focus();
      await user.keyboard('{Enter}');
      
      expect(haircutService).toHaveAttribute('aria-checked', 'true');
    });

    it('has proper focus management', async () => {
      render(<UniversalBooking config={mockSalonConfig} />);
      
      const haircutService = screen.getByRole('radio', { name: /Haircut/ });
      await user.click(haircutService);
      
      const nextButton = screen.getByRole('button', { name: /proceed to next step/i });
      await user.click(nextButton);
      
      await waitFor(() => {
        const stepContent = screen.getByText('Choose your stylist').closest('.step-content');
        expect(stepContent).toHaveAttribute('tabindex', '-1');
      });
    });
  });

  describe('Error Handling', () => {
    it('handles API errors gracefully', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'));
      
      render(<UniversalBooking config={mockSalonConfig} />);
      
      // Navigate to timeslot step to trigger API call
      const haircutService = screen.getByRole('radio', { name: /Haircut/ });
      await user.click(haircutService);
      
      let nextButton = screen.getByRole('button', { name: /proceed to next step/i });
      await user.click(nextButton);
      
      await waitFor(async () => {
        const aliceProvider = screen.getByRole('radio', { name: /Provider: Alice Johnson/ });
        await user.click(aliceProvider);
      });
      
      nextButton = screen.getByRole('button', { name: /proceed to next step/i });
      await user.click(nextButton);
      
      // Should not crash and should show no slots
      await waitFor(() => {
        expect(screen.queryByText(/10:00 AM/)).not.toBeInTheDocument();
      });
    });

    it('handles booking failures gracefully', async () => {
      const alertSpy = jest.spyOn(window, 'alert').mockImplementation(() => {});
      
      mockFetch
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ slots: mockTimeslots })
        })
        .mockRejectedValueOnce(new Error('Booking failed'));
      
      render(<UniversalBooking config={mockSalonConfig} />);
      
      // Complete booking flow
      const haircutService = screen.getByRole('radio', { name: /Haircut/ });
      await user.click(haircutService);
      
      let nextButton = screen.getByRole('button', { name: /proceed to next step/i });
      await user.click(nextButton);
      
      await waitFor(async () => {
        const aliceProvider = screen.getByRole('radio', { name: /Provider: Alice Johnson/ });
        await user.click(aliceProvider);
      });
      
      nextButton = screen.getByRole('button', { name: /proceed to next step/i });
      await user.click(nextButton);
      
      await waitFor(async () => {
        const firstSlot = screen.getByLabelText(/Time slot from 10:00 AM/);
        await user.click(firstSlot);
      });
      
      const bookButton = screen.getByRole('button', { name: /complete booking/i });
      await user.click(bookButton);
      
      await waitFor(() => {
        expect(alertSpy).toHaveBeenCalledWith(expect.stringContaining('Booking failed'));
      });
      
      alertSpy.mockRestore();
    });
  });

  describe('Navigation', () => {
    it('allows going back to previous steps', async () => {
      render(<UniversalBooking config={mockSalonConfig} />);
      
      // Navigate forward
      const haircutService = screen.getByRole('radio', { name: /Haircut/ });
      await user.click(haircutService);
      
      const nextButton = screen.getByRole('button', { name: /proceed to next step/i });
      await user.click(nextButton);
      
      await waitFor(() => {
        expect(screen.getByText('Choose your stylist')).toBeInTheDocument();
      });
      
      // Navigate back
      const backButton = screen.getByRole('button', { name: /go to previous step/i });
      await user.click(backButton);
      
      await waitFor(() => {
        expect(screen.getByText('Choose a service')).toBeInTheDocument();
      });
    });

    it('preserves selections when navigating back and forth', async () => {
      render(<UniversalBooking config={mockSalonConfig} />);
      
      // Select service
      const haircutService = screen.getByRole('radio', { name: /Haircut/ });
      await user.click(haircutService);
      expect(haircutService).toHaveAttribute('aria-checked', 'true');
      
      // Navigate forward and back
      const nextButton = screen.getByRole('button', { name: /proceed to next step/i });
      await user.click(nextButton);
      
      const backButton = screen.getByRole('button', { name: /go to previous step/i });
      await user.click(backButton);
      
      // Check selection is preserved
      await waitFor(() => {
        const haircutServiceAgain = screen.getByRole('radio', { name: /Haircut/ });
        expect(haircutServiceAgain).toHaveAttribute('aria-checked', 'true');
      });
    });
  });
});