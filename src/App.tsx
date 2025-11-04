import React, { Suspense } from "react";
import UniversalBooking from "./UniversalBooking";
import LoadingComponent from "./LoadingComponent";
import ErrorBoundary from "./ErrorBoundary";
import type { AppProps } from "./types";

const App: React.FC<AppProps> = ({ config, error }) => {
  // If there's an error prop, we might want to show an error state
  if (error) {
    console.error('App received error:', error);
  }

  return (
    <div role="application" aria-label={`${config?.branding?.name || 'Booking'} Application`}>
      {/* Skip navigation for keyboard users */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      
      <ErrorBoundary 
        showErrorDetails={process.env.NODE_ENV === 'development'}
        userId={config?.branding?.name} // Use app name as a basic identifier
      >
        <Suspense fallback={<LoadingComponent />}>
          <div id="main-content">
            <UniversalBooking config={config} />
          </div>
        </Suspense>
      </ErrorBoundary>
    </div>
  );
};

export default App;