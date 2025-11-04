import React from 'react';
import './ErrorPage.css';
import type { ErrorPageComponentProps } from './types';

const ErrorPageComponent: React.FC<ErrorPageComponentProps> = ({ 
  errorCode = '404', 
  title = 'Oops! Page Not Found',
  message = 'The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.',
  showHomeButton = true,
  customActions = null
}) => {
  const handleGoHome = (): void => {
    window.location.href = '/';
  };

  const handleGoBack = (): void => {
    window.history.back();
  };

  return (
    <div className="error-page">
      <div className="error-content">
        <div className="error-animation">
          <div className="error-code">{errorCode}</div>
          <div className="error-icon">
            <svg 
              width="100" 
              height="100" 
              viewBox="0 0 100 100" 
              fill="none" 
              xmlns="http://www.w3.org/2000/svg"
              className="sad-face"
            >
              <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="4"/>
              <circle cx="35" cy="40" r="3" fill="currentColor"/>
              <circle cx="65" cy="40" r="3" fill="currentColor"/>
              <path 
                d="M30 65 Q50 80 70 65" 
                stroke="currentColor" 
                strokeWidth="3" 
                fill="none" 
                strokeLinecap="round"
                transform="rotate(180 50 65)"
              />
            </svg>
          </div>
        </div>
        
        <div className="error-text">
          <h1 className="error-title">{title}</h1>
          <p className="error-message">{message}</p>
        </div>
        
        {!customActions ? (
          <div className="error-actions">
            {showHomeButton && (
              <button 
                className="error-button primary" 
                onClick={handleGoHome}
                aria-label="Go to homepage"
              >
                Go Home
              </button>
            )}
            <button 
              className="error-button secondary" 
              onClick={handleGoBack}
              aria-label="Go back to previous page"
            >
              Go Back
            </button>
          </div>
        ) : (
          <div className="error-actions">
            {customActions}
          </div>
        )}
        
        <div className="error-footer">
          <p>If you believe this is a mistake, please contact support.</p>
        </div>
      </div>
      
      {/* Background decoration */}
      <div className="error-background">
        <div className="floating-shape shape-1"></div>
        <div className="floating-shape shape-2"></div>
        <div className="floating-shape shape-3"></div>
        <div className="floating-shape shape-4"></div>
      </div>
    </div>
  );
};

export default ErrorPageComponent;