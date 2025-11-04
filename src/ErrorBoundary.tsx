import React from 'react';
import ErrorPageComponent from './ErrorPageComponent';
import type { 
  ErrorBoundaryProps, 
  ErrorBoundaryState, 
  ErrorInfo,
  ErrorFallbackProps 
} from './types';

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { 
      hasError: false, 
      error: null, 
      errorInfo: null,
      errorId: null
    };
  }

  static getDerivedStateFromError(_error: Error): Partial<ErrorBoundaryState> {
    // Update state so the next render will show the fallback UI
    return { 
      hasError: true,
      errorId: Date.now().toString(36) + Math.random().toString(36).substr(2)
    };
  }

  override componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    // Log the error to an error reporting service
    this.setState({
      error: error,
      errorInfo: errorInfo
    });

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('ErrorBoundary caught an error:', error, errorInfo);
    }

    // You can also log the error to an error reporting service here
    this.logErrorToService(error, errorInfo);

    // Call onError prop if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  logErrorToService = (error: Error, errorInfo: ErrorInfo): void => {
    // Example: Log to external service
    // This is where you'd integrate with services like Sentry, LogRocket, etc.
    try {
      const errorData = {
        message: error.message,
        stack: error.stack,
        componentStack: errorInfo.componentStack,
        errorId: this.state.errorId,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        url: window.location.href,
        userId: this.props.userId || 'anonymous'
      };

      // Example API call (uncomment and modify as needed)
      // fetch('/api/log-error', {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //   },
      //   body: JSON.stringify(errorData)
      // });

      console.warn('Error logged:', errorData);
    } catch (loggingError) {
      console.error('Failed to log error:', loggingError);
    }
  };

  handleRetry = (): void => {
    this.setState({ 
      hasError: false, 
      error: null, 
      errorInfo: null,
      errorId: null
    });
  };

  handleReportError = (): void => {
    const errorReport = {
      errorId: this.state.errorId,
      message: this.state.error?.message,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href
    };

    // Copy error details to clipboard
    navigator.clipboard.writeText(JSON.stringify(errorReport, null, 2))
      .then(() => {
        alert('Error details copied to clipboard. Please send this to support.');
      })
      .catch(() => {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = JSON.stringify(errorReport, null, 2);
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        alert('Error details copied to clipboard. Please send this to support.');
      });
  };

  override render(): React.ReactNode {
    if (this.state.hasError) {
      // Check if custom fallback is provided
      if (this.props.fallback) {
        return this.props.fallback(
          this.state.error, 
          this.state.errorInfo, 
          this.handleRetry
        );
      }

      // Check if custom fallback component is provided
      if (this.props.FallbackComponent) {
        const FallbackComponent = this.props.FallbackComponent;
        return (
          <FallbackComponent
            error={this.state.error}
            errorInfo={this.state.errorInfo}
            resetError={this.handleRetry}
            onReportError={this.handleReportError}
            errorId={this.state.errorId}
          />
        );
      }

      // Default fallback using ErrorPageComponent
      return (
        <div role="alert" aria-live="assertive">
          <ErrorPageComponent
            errorCode="500"
            title="Something went wrong"
            message={
              this.props.showErrorDetails && process.env.NODE_ENV === 'development'
                ? `${this.state.error?.message || 'An unexpected error occurred'}`
                : "We're sorry, but something unexpected happened. Please try refreshing the page."
            }
            showHomeButton={true}
            customActions={
              <div style={{ marginTop: '1rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                <button 
                  className="error-button secondary"
                  onClick={this.handleRetry}
                  aria-label="Try again to reload the application"
                >
                  Try Again
                </button>
                <button 
                  className="error-button secondary"
                  onClick={this.handleReportError}
                  aria-label="Report this error to support"
                >
                  Report Error
                </button>
                {process.env.NODE_ENV === 'development' && (
                  <details style={{ marginTop: '1rem', textAlign: 'left', maxWidth: '600px' }}>
                    <summary 
                      style={{ cursor: 'pointer', marginBottom: '0.5rem' }}
                      aria-label="Show detailed error information for developers"
                    >
                      Show Error Details (Dev Mode)
                    </summary>
                    <pre style={{ 
                      background: 'rgba(0,0,0,0.3)', 
                      padding: '1rem', 
                      borderRadius: '8px', 
                      fontSize: '0.8rem',
                      overflow: 'auto',
                      maxHeight: '300px'
                    }}
                    aria-label="Error details"
                    >
                      <strong>Error:</strong> {this.state.error?.message}
                      {'\n\n'}
                      <strong>Stack:</strong> {this.state.error?.stack}
                      {'\n\n'}
                      <strong>Component Stack:</strong> {this.state.errorInfo?.componentStack}
                    </pre>
                  </details>
                )}
              </div>
            }
          />
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

// Hook-based version for functional components
export const useErrorHandler = () => {
  const [error, setError] = React.useState<{ error: Error; errorInfo: ErrorInfo } | null>(null);

  const resetError = React.useCallback(() => {
    setError(null);
  }, []);

  const captureError = React.useCallback((error: Error, errorInfo: ErrorInfo = { componentStack: '' }) => {
    setError({ error, errorInfo });
    
    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('Error captured:', error, errorInfo);
    }
  }, []);

  return {
    error,
    resetError,
    captureError
  };
};

// HOC for wrapping functional components with error boundary
export const withErrorBoundary = <P extends object>(
  Component: React.ComponentType<P>, 
  fallbackComponent?: React.ComponentType<ErrorFallbackProps>
) => {
  return function WrappedComponent(props: P) {
    return (
      <ErrorBoundary {...(fallbackComponent ? { FallbackComponent: fallbackComponent } : {})}>
        <Component {...props} />
      </ErrorBoundary>
    );
  };
};