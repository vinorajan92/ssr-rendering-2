import React, { useState, useEffect, useRef } from 'react';
import './UniversalBooking.css';
import type { 
  UniversalBookingProps, 
  Selections, 
  Provider, 
  TimeSlot, 
  Session, 
  RentalItem, 
  DateRange,
  TimeSlotItemProps,
  BookingPayload,
  BookingResult,
  SalonBookingPayload,
  ClassBookingPayload,
  RentalBookingPayload
} from './types';

const UniversalBooking: React.FC<UniversalBookingProps> = ({ config }) => {
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [selections, setSelections] = useState<Selections>({});
  const [availableData, setAvailableData] = useState<(TimeSlot | Session | RentalItem)[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [announceMessage, setAnnounceMessage] = useState<string>('');
  
  // Refs for focus management
  const stepContentRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const mainContentRef = useRef<HTMLElement>(null);

  // Announce step changes to screen readers
  useEffect(() => {
    if (config.layout.flow.length > 1) {
      const stepName = getStepLabel(config.layout.flow[currentStep]);
      setAnnounceMessage(`Step ${currentStep + 1} of ${config.layout.flow.length}: ${stepName}`);
      
      // Focus the step content for screen readers
      if (stepContentRef.current) {
        stepContentRef.current.focus();
      }
    }
  }, [currentStep, config.layout.flow]);

  // Live region for announcements
  useEffect(() => {
    if (announceMessage) {
      const timer = setTimeout(() => setAnnounceMessage(''), 100);
      return () => clearTimeout(timer);
    }
  }, [announceMessage]);

  const TimeSlotItem: React.FC<TimeSlotItemProps> = ({ index, style, data }) => {
    const { slots, selections, handleSelection } = data;
    const slot = slots[index] as TimeSlot;
    const isSelected = selections.timeslot?.start === slot.start;
    const isAvailable = slot.available;

    const handleClick = () => {
      if (isAvailable) {
        handleSelection('timeslot', slot);
        setAnnounceMessage(`Selected time slot: ${new Date(slot.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`);
      }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleClick();
      }
    };

    return (
      <div style={style}>
        <div
          className={`time-slot ${!isAvailable ? 'unavailable' : ''} ${isSelected ? 'selected' : ''}`}
          onClick={handleClick}
          onKeyDown={handleKeyDown}
          tabIndex={isAvailable ? 0 : -1}
          role="button"
          aria-pressed={isSelected}
          aria-disabled={!isAvailable}
          aria-label={`Time slot from ${new Date(slot.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} to ${new Date(slot.end).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}${!isAvailable ? ' - unavailable' : ''}${slot.capacityRemaining ? ` - ${slot.capacityRemaining} spots remaining` : ''}`}
        >
          <div className="slot-time">
            {new Date(slot.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - 
            {new Date(slot.end).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
          {!slot.available && <div className="slot-status">Booked</div>}
          {slot.available && slot.capacityRemaining && (
            <div className="slot-capacity">{slot.capacityRemaining} spots left</div>
          )}
        </div>
      </div>
    );
  };

  const TimeslotStep: React.FC = () => (
    <div className="step-content" ref={stepContentRef} tabIndex={-1}>
      <h2 className="step-title" id="step-title">
        {config.copy.timeLabel || 'Pick a time'}
      </h2>
      <div className="selection-summary" aria-label="Current selections">
        <div>Service: {selections.service?.name} (${selections.service?.price})</div>
        <div>Provider: {selections.provider?.name}</div>
      </div>
      {loading ? (
        <div className="loading" role="status" aria-live="polite">
          Loading available times...
        </div>
      ) : (
        <div 
          className="time-slots-virtualized"
          role="radiogroup"
          aria-labelledby="step-title"
          aria-describedby="timeslot-instructions"
        >
          <div id="timeslot-instructions" className="sr-only">
            Use arrow keys to navigate between time slots. Press Enter or Space to select.
          </div>
          {(availableData as TimeSlot[]).map((_slot, index) => (
            <TimeSlotItem 
              key={index} 
              index={index} 
              style={{}} 
              data={{ 
                slots: availableData as TimeSlot[], 
                selections, 
                handleSelection 
              }} 
            />
          ))}
        </div>
      )}
    </div>
  );

  // Reset state when config changes
  useEffect(() => {
    setCurrentStep(0);
    setSelections({});
    setAvailableData([]);
  }, [config]);

  // Load data when moving to a new step
  useEffect(() => {
    const currentStepName = config.layout.flow[currentStep];
    if (currentStepName && shouldLoadData(currentStepName)) {
      setLoading(true);
      async function fetchData(): Promise<void> {
        try {
          if (!config.availability?.endpoint) {
            throw new Error('Availability endpoint not configured');
          }

          let url = config.availability.endpoint;
          const params = new URLSearchParams();

          if (selections.service && config.availability.queryMap) {
            const serviceKey = config.availability.queryMap[selections.service.type + 'Id'];
            if (serviceKey) {
              params.append(serviceKey, selections.service.id);
            }
          }
          
          if (selections.provider && config.availability.queryMap) {
            const providerKey = config.availability.queryMap[selections.provider.type + 'Id'];
            if (providerKey) {
              params.append(providerKey, selections.provider.id);
            }
          }

          const queryString = params.toString();
          if (queryString) {
            url += (url.includes('?') ? '&' : '?') + queryString;
          }

          const res = await fetch(url);
          if (!res.ok) {
            throw new Error(`Failed to fetch availability: ${res.status}`);
          }
          
          const data = await res.json();
          setAvailableData(data.sessions || data.inventory || data.slots || []);
        } catch (err) {
          console.error("Error fetching availability:", err);
          setAvailableData([]);
        } finally {
          setLoading(false);
        }
      }
      fetchData();
    }
  }, [currentStep, selections, config]);

  const shouldLoadData = (stepName: string): boolean => {
    switch (config.vertical) {
      case 'salon':
        return stepName === 'timeslot' && !!selections.service && !!selections.provider && !selections.timeslot;
      case 'class':
        return stepName === 'session' && !selections.session
      case 'rental':
        return stepName === 'item' && !!selections.dateRange && !selections.item;
      default:
        return false;
    }
  };

  const handleSelection = <K extends keyof Selections>(key: K, value: Selections[K]): void => {
    setSelections(prev => ({ ...prev, [key]: value }));
    
    // Auto-advance for single-step flows or when selection is complete
    if (config.layout.flow.length === 1 || canProceedToNext(key, value)) {
      if (currentStep < config.layout.flow.length - 1) {
        setCurrentStep(currentStep + 1);
      }
    }
  };

  // Handle keyboard navigation for steps
  const handleStepKeyDown = (e: React.KeyboardEvent, direction: 'next' | 'prev') => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (direction === 'next' && currentStep < config.layout.flow.length - 1) {
        setCurrentStep(currentStep + 1);
      } else if (direction === 'prev' && currentStep > 0) {
        setCurrentStep(currentStep - 1);
      }
    }
  };

  const canProceedToNext = (_key: keyof Selections, value: Selections[keyof Selections]): boolean => {
    const currentStepName = config.layout.flow[currentStep];
    switch (currentStepName) {
      case 'catalog':
      case 'service':
      case 'provider':
      case 'session':
      case 'timeslot':
      case 'item':
        return value !== null && value !== undefined;
      case 'dateRange':
        return !!(value as DateRange)?.startDate && !!(value as DateRange)?.endDate;
      default:
        return false;
    }
  };

  const getAvailableProviders = (): Provider[] => {
    if (config.vertical !== 'salon') return [];
    // In a real app, this would filter providers based on service capabilities
    return config.resources || [];
  };

  const handleBooking = async (): Promise<void> => {
    if (!config.booking?.endpoint) {
      alert('Booking endpoint not configured');
      return;
    }

    const bookingData = {
      vertical: config.vertical,
      selections,
      endpoint: config.booking.endpoint
    };
    
    console.log('Booking request:', bookingData);
    
    try {
      // Prepare the booking payload
      let bookingPayload: BookingPayload;
      
      switch (config.vertical) {
        case 'salon':
          if (!selections.service || !selections.provider || !selections.timeslot) {
            throw new Error('Missing required selections for salon booking');
          }
          bookingPayload = {
            serviceId: selections.service.id,
            providerId: selections.provider.id,
            timeslotStart: selections.timeslot.start,
            timeslotEnd: selections.timeslot.end,
            capacityRequested: 1
          } as SalonBookingPayload;
          break;
        case 'class':
          if (!selections.session) {
            throw new Error('Missing required selections for class booking');
          }
          bookingPayload = {
            sessionId: selections.session.id,
            capacityRequested: 1
          } as ClassBookingPayload;
          break;
        case 'rental':
          if (!selections.item || !selections.dateRange) {
            throw new Error('Missing required selections for rental booking');
          }
          bookingPayload = {
            itemId: selections.item.id,
            startDate: selections.dateRange.startDate,
            endDate: selections.dateRange.endDate,
            nights: selections.dateRange.nights,
            capacityRequested: 1
          } as RentalBookingPayload;
          break;
        default:
          throw new Error(`Unsupported vertical: ${config.vertical}`);
      }

      // Make the POST request
      const response = await fetch(config.booking.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bookingPayload)
      });

      if (!response.ok) {
        throw new Error(`Booking failed: ${response.status} ${response.statusText}`);
      }

      const bookingResult: BookingResult = await response.json();
      console.log('Booking success:', bookingResult);

      alert(`Booking ID: ${bookingResult.bookingId || bookingResult.id}`);

      // Reset the form after successful booking
      setSelections({});
      setCurrentStep(0);
      setAvailableData([]);

    } catch (error) {
      console.error('Booking error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      alert(`Booking failed: ${errorMessage}`);
    }
  };

  const isBookingComplete = (): boolean => {
    return config.layout.flow.every(step => {
      switch (step) {
        case 'service': return !!selections.service;
        case 'provider': return !!selections.provider;
        case 'dateRange': return !!selections.dateRange;
        case 'session': return !!selections.session;
        case 'timeslot': return !!selections.timeslot;
        case 'item': return !!selections.item;
        default: return false;
      }
    });
  };

  const renderStepContent = (): JSX.Element => {
    const currentStepName = config.layout.flow[currentStep];
    switch (currentStepName) {
      case 'catalog': 
      case 'service':
        return <ServiceStep />;
      case 'item':
        return <ItemStep />;
      case 'provider':
        return <ProviderStep />;
      case 'dateRange':
        return <DateRangeStep />;
      case 'session':
        return <SessionStep />;
      case 'timeslot':
        return <TimeslotStep />;
      default:
        return <div>Unknown step</div>;
    }
  };

  // Step Components
  const ServiceStep: React.FC = () => (
    <div className="step-content" ref={stepContentRef} tabIndex={-1}>
      <h2 className="step-title" id="step-title">
        {config.copy.servicesLabel || 'Choose a service'}
      </h2>
      <div 
        className="items-grid"
        role="radiogroup"
        aria-labelledby="step-title"
        aria-describedby="service-instructions"
      >
        <div id="service-instructions" className="sr-only">
          Use Tab to navigate between services. Press Enter or Space to select a service.
        </div>
        {config.catalog.map((service, index) => {
          const isSelected = selections.service?.id === service.id;
          return (
            <div
              key={service.id}
              className={`item-card ${isSelected ? 'selected' : ''}`}
              onClick={() => {
                handleSelection('service', service);
                setAnnounceMessage(`Selected service: ${service.name}`);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleSelection('service', service);
                  setAnnounceMessage(`Selected service: ${service.name}`);
                }
              }}
              tabIndex={0}
              role="radio"
              aria-checked={isSelected}
              aria-describedby={`service-${service.id}-details`}
              aria-label={`${service.name}, ${service.durationMinutes ? `${service.durationMinutes} minutes, ` : ''}$${service.price || service.pricePerNight}${service.pricePerNight ? ' per night' : ''}`}
            >
              <h3 className="item-name">{service.name}</h3>
              <div className="item-details" id={`service-${service.id}-details`}>
                {service.durationMinutes && (
                  <span className="item-duration" aria-label={`Duration: ${service.durationMinutes} minutes`}>
                    {service.durationMinutes} min
                  </span>
                )}
                <span className="item-price" aria-label={`Price: $${service.price || service.pricePerNight}${service.pricePerNight ? ' per night' : ''}`}>
                  ${service.price || service.pricePerNight}
                  {service.pricePerNight && '/night'}
                </span>
              </div>
              {service.seatsTotal && (
                <div className="item-capacity" aria-label={`Total seats: ${service.seatsTotal}`}>
                  {service.seatsTotal} seats total
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  const ProviderStep: React.FC = () => (
    <div className="step-content" ref={stepContentRef} tabIndex={-1}>
      <h2 className="step-title" id="step-title">
        {config.copy.providersLabel || 'Choose your provider'}
      </h2>
      {selections.service && (
        <div className="selection-summary" aria-label="Selected service">
          Selected: {selections.service.name} (${selections.service.price})
        </div>
      )}
      <div 
        className="providers-grid"
        role="radiogroup"
        aria-labelledby="step-title"
        aria-describedby="provider-instructions"
      >
        <div id="provider-instructions" className="sr-only">
          Use Tab to navigate between providers. Press Enter or Space to select a provider.
        </div>
        {getAvailableProviders().map((provider) => {
          const isSelected = selections.provider?.id === provider.id;
          return (
            <div
              key={provider.id}
              className={`provider-card ${isSelected ? 'selected' : ''}`}
              onClick={() => {
                handleSelection('provider', provider);
                setAnnounceMessage(`Selected provider: ${provider.name}`);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleSelection('provider', provider);
                  setAnnounceMessage(`Selected provider: ${provider.name}`);
                }
              }}
              tabIndex={0}
              role="radio"
              aria-checked={isSelected}
              aria-label={`Provider: ${provider.name}`}
            >
              <div className="provider-avatar" aria-hidden="true">
                {provider.name.charAt(0)}
              </div>
              <h3 className="provider-name">{provider.name}</h3>
            </div>
          );
        })}
      </div>
    </div>
  );

  const DateRangeStep: React.FC = () => {
    const calculateNights = (startDate: string, endDate: string): number => {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    };

    const handleStartDateChange = (startDate: string) => {
      if (selections.dateRange?.endDate) {
        const nights = calculateNights(startDate, selections.dateRange.endDate);
        handleSelection('dateRange', { 
          ...selections.dateRange, 
          startDate,
          nights
        });
        setAnnounceMessage(`Check-in date selected: ${new Date(startDate).toLocaleDateString()}`);
      } else {
        handleSelection('dateRange', { startDate, endDate: '', nights: 0 });
        setAnnounceMessage(`Check-in date selected: ${new Date(startDate).toLocaleDateString()}`);
      }
    };

    const handleEndDateChange = (endDate: string) => {
      if (selections.dateRange?.startDate) {
        const nights = calculateNights(selections.dateRange.startDate, endDate);
        handleSelection('dateRange', { 
          ...selections.dateRange, 
          endDate,
          nights
        });
        setAnnounceMessage(`Check-out date selected: ${new Date(endDate).toLocaleDateString()}. ${nights} nights total.`);
      }
    };

    return (
      <div className="step-content" ref={stepContentRef} tabIndex={-1}>
        <h2 className="step-title" id="step-title">
          {config.copy.dateRangeLabel || 'Select dates'}
        </h2>
        <div className="date-picker" role="group" aria-labelledby="step-title">
          <div className="form-field">
            <label htmlFor="checkin-date">Check-in date</label>
            <input
              id="checkin-date"
              type="date"
              min={new Date().toISOString().split('T')[0]}
              value={selections.dateRange?.startDate || ''}
              onChange={(e) => handleStartDateChange(e.target.value)}
              aria-describedby="checkin-help"
              required
            />
            <div id="checkin-help" className="sr-only">
              Select your arrival date
            </div>
          </div>
          
          <div className="form-field">
            <label htmlFor="checkout-date">Check-out date</label>
            <input
              id="checkout-date"
              type="date"
              min={selections.dateRange?.startDate || new Date().toISOString().split('T')[0]}
              value={selections.dateRange?.endDate || ''}
              onChange={(e) => handleEndDateChange(e.target.value)}
              aria-describedby="checkout-help"
              disabled={!selections.dateRange?.startDate}
              required
            />
            <div id="checkout-help" className="sr-only">
              Select your departure date
            </div>
          </div>
        </div>
        {selections.dateRange && selections.dateRange.nights > 0 && (
          <div 
            className="nights-display"
            role="status"
            aria-live="polite"
            aria-label={`${selections.dateRange.nights} nights selected`}
          >
            {selections.dateRange.nights} night(s) selected
          </div>
        )}
      </div>
    );
  };

  const SessionStep: React.FC = () => (
    <div className="step-content">
      <h2 className="step-title">
        {config.copy.sessionLabel || 'Select a session'}
      </h2>
      {loading ? (
        <div className="loading">Loading sessions...</div>
      ) : (
        <div className="sessions-list">
          {(availableData as Session[]).map((session, index) => (
            <div
              key={index}
              className={`session-slot ${selections.session?.id === session.id ? 'selected' : ''} ${(session.seatsTotal - session.seatsBooked) === 0 ? 'full' : ''}`}
              onClick={() => (session.seatsTotal - session.seatsBooked) > 0 && handleSelection('session', session)}
            >
              <div className="session-time">
                {new Date(session.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - 
                {new Date(session.end).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
              <div className="session-info">
                {session.seatsBooked < session.seatsTotal ? (
                  <span className="seats-left">
                    {session.seatsTotal - session.seatsBooked} {config.copy.seatsLeftLabel || 'seats left'}
                  </span>
                ) : (
                  <span className="seats-full">Full</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const ItemStep: React.FC = () => (
    <div className="step-content">
      <h2 className="step-title">Choose your rental</h2>
      {selections.dateRange && (
        <div className="selection-summary">
          {selections.dateRange.startDate} to {selections.dateRange.endDate} 
          ({selections.dateRange.nights} nights)
        </div>
      )}
      {loading ? (
        <div className="loading">Checking availability...</div>
      ) : (
        <div className="items-grid">
          {(availableData as RentalItem[]).map((item) => (
            <div
              key={item.id}
              className={`item-card ${selections.item?.id === item.id ? 'selected' : ''}`}
              onClick={() => handleSelection('item', item)}
            >
              <h3 className="item-name">{item.name}</h3>
              <div className="item-details">
              </div>
              {selections.dateRange && selections.dateRange.nights && (
                <div className="total-price">
                  Total: {item.availableCount}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const getStepLabel = (step: string): string => {
    switch (step) {
      case 'service': return config.copy.servicesLabel || 'Service';
      case 'provider': return config.copy.providersLabel || 'Provider';
      case 'dateRange': return config.copy.dateRangeLabel || 'Dates';
      case 'session': return config.copy.sessionLabel || 'Session';
      case 'timeslot': return config.copy.timeLabel || 'Time';
      case 'item': return 'Item';
      default: return step;
    }
  };

  return (
    <main 
      ref={mainContentRef}
      className="universal-booking" 
      style={{
        '--primary-color': config.branding.theme.primary,
        '--text-color': config.branding.theme.text,
        '--background-color': config.branding.theme.background
      } as React.CSSProperties}
      role="main"
      aria-label={`${config.branding.name} booking system`}
    >
      {/* Screen reader announcements */}
      <div 
        aria-live="polite" 
        aria-atomic="true" 
        className="sr-only"
        id="step-announcements"
      >
        {announceMessage}
      </div>

      <header className="booking-header">
        <h1 className="brand-name">{config.branding.name}</h1>
      </header>

      <div className="booking-container">
        {/* Progress indicator for multi-step flows */}
        {config.layout.flow.length > 1 && (
          <nav 
            className="booking-progress"
            aria-label="Booking progress"
            ref={progressRef}
          >
            <ol className="progress-list">
              {config.layout.flow.map((step, index) => (
                <li
                  key={step}
                  className={`progress-step ${index === currentStep ? 'active' : ''} ${index < currentStep ? 'completed' : ''}`}
                  aria-current={index === currentStep ? 'step' : undefined}
                >
                  <span 
                    className="step-number" 
                    aria-label={`Step ${index + 1}`}
                  >
                    {index + 1}
                  </span>
                  <span className="step-label">{getStepLabel(step)}</span>
                </li>
              ))}
            </ol>
          </nav>
        )}

        {/* Step content */}
        <section aria-live="polite" aria-busy={loading}>
          {renderStepContent()}
        </section>

        {/* Navigation */}
        <nav className="booking-actions" aria-label="Booking navigation">
          {currentStep > 0 && (
            <button
              className="btn btn-secondary"
              onClick={() => setCurrentStep(currentStep - 1)}
              onKeyDown={(e) => handleStepKeyDown(e, 'prev')}
              aria-label="Go to previous step"
            >
              Back
            </button>
          )}
          
          {currentStep < config.layout.flow.length - 1 ? (
            <button
              className="btn btn-primary"
              disabled={!canProceedToNext(config.layout.flow[currentStep] as keyof Selections, selections[config.layout.flow[currentStep] as keyof Selections])}
              onClick={() => setCurrentStep(currentStep + 1)}
              onKeyDown={(e) => handleStepKeyDown(e, 'next')}
              aria-label="Proceed to next step"
              aria-describedby={!canProceedToNext(config.layout.flow[currentStep] as keyof Selections, selections[config.layout.flow[currentStep] as keyof Selections]) ? 'next-disabled-reason' : undefined}
            >
              Next
              {!canProceedToNext(config.layout.flow[currentStep] as keyof Selections, selections[config.layout.flow[currentStep] as keyof Selections]) && (
                <span id="next-disabled-reason" className="sr-only">
                  Please make a selection to continue
                </span>
              )}
            </button>
          ) : (
            <button
              className="btn btn-primary cta-button"
              disabled={!isBookingComplete()}
              onClick={handleBooking}
              aria-label="Complete booking"
              aria-describedby={!isBookingComplete() ? 'booking-disabled-reason' : undefined}
            >
              {config.copy.cta}
              {!isBookingComplete() && (
                <span id="booking-disabled-reason" className="sr-only">
                  Please complete all required selections to book
                </span>
              )}
            </button>
          )}
        </nav>
      </div>
    </main>
  );
};

export default UniversalBooking;