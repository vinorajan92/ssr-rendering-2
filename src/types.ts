// Global type definitions for the application

declare global {
  interface Window {
    __INITIAL_STATE__?: AppConfig;
  }
}

// Base configuration types
export interface BrandingTheme {
  primary: string;
  text: string;
  background: string;
}

export interface Branding {
  name: string;
  theme: BrandingTheme;
}

export interface Layout {
  flow: Array<'service' | 'provider' | 'dateRange' | 'session' | 'timeslot' | 'item' | 'catalog'>;
}

export interface Copy {
  cta: string;
  servicesLabel?: string;
  providersLabel?: string;
  dateRangeLabel?: string;
  sessionLabel?: string;
  timeLabel?: string;
  seatsLeftLabel?: string;
}

// Service/Item types
export interface Service {
  id: string;
  name: string;
  price: number;
  durationMinutes?: number;
  seatsTotal?: number;
  type: string;
  pricePerNight?: number;
}

export interface Provider {
  id: string;
  name: string;
  type: string;
}

export interface TimeSlot {
  start: string;
  end: string;
  available: boolean;
  capacityRemaining?: number;
}

export interface Session {
  id: string;
  start: string;
  end: string;
  seatsTotal: number;
  seatsBooked: number;
  time?: string;
}

export interface RentalItem {
  id: string;
  name: string;
  availableCount: number;
}

export interface DateRange {
  startDate: string;
  endDate: string;
  nights: number;
}

// API configuration types
export interface AvailabilityConfig {
  endpoint: string;
  queryMap: Record<string, string>;
}

export interface BookingConfig {
  endpoint: string;
}

// Main app configuration
export interface AppConfig {
  branding: Branding;
  vertical: 'salon' | 'class' | 'rental';
  layout: Layout;
  catalog: Service[];
  resources?: Provider[];
  copy: Copy;
  availability?: AvailabilityConfig;
  booking?: BookingConfig;
}

// Component props types
export interface AppProps {
  config: AppConfig;
  error?: string;
}

export interface UniversalBookingProps {
  config: AppConfig;
}

// Selection state types
export interface Selections {
  service?: Service;
  provider?: Provider;
  dateRange?: DateRange;
  session?: Session;
  timeslot?: TimeSlot;
  item?: RentalItem;
}

// Error boundary types
export interface ErrorInfo {
  componentStack: string;
}

export interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  errorId: string | null;
}

export interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: (error: Error | null, errorInfo: ErrorInfo | null, retry: () => void) => React.ReactNode;
  FallbackComponent?: React.ComponentType<ErrorFallbackProps>;
  showErrorDetails?: boolean;
  userId?: string;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

export interface ErrorFallbackProps {
  error: Error | null;
  errorInfo: ErrorInfo | null;
  resetError: () => void;
  onReportError: () => void;
  errorId: string | null;
}

// Error page component props
export interface ErrorPageComponentProps {
  errorCode?: string;
  title?: string;
  message?: string;
  showHomeButton?: boolean;
  customActions?: React.ReactNode;
}

// Loading component props
export interface LoadingComponentProps {
  message?: string;
  showMessage?: boolean;
  variant?: 'spinner' | 'dots' | 'pulse' | 'bars';
  size?: 'small' | 'medium' | 'large';
  overlay?: boolean;
}

// Time slot item props for virtualization
export interface TimeSlotItemProps {
  index: number;
  style: React.CSSProperties;
  data: {
    slots: TimeSlot[];
    selections: Selections;
    handleSelection: (key: keyof Selections, value: any) => void;
  };
}

// Booking payload types
export interface SalonBookingPayload {
  serviceId: string;
  providerId: string;
  timeslotStart: string;
  timeslotEnd: string;
  capacityRequested: number;
}

export interface ClassBookingPayload {
  sessionId: string;
  serviceId: string;
  capacityRequested: number;
}

export interface RentalBookingPayload {
  itemId: string;
  startDate: string;
  endDate: string;
  nights: number;
  capacityRequested: number;
}

export type BookingPayload = SalonBookingPayload | ClassBookingPayload | RentalBookingPayload;

export interface BookingResult {
  bookingId?: string;
  id?: string;
}

// Server-side rendering types
export interface RenderResult {
  html: string;
  config: AppConfig;
  error?: string;
}

export interface RenderFunction {
  (configUrl?: string): Promise<RenderResult>;
}

export interface ServerEntryModule {
  render: RenderFunction;
}

export {};