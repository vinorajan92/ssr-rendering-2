import React from 'react';
import './Loading.css';
import type { LoadingComponentProps } from './types';

const LoadingComponent: React.FC<LoadingComponentProps> = ({ 
  message = 'Loading...', 
  showMessage = true,
  variant = 'spinner', // 'spinner', 'dots', 'pulse', 'bars'
  size = 'medium', // 'small', 'medium', 'large'
  overlay = false // if true, shows as overlay instead of full page
}) => {
  const renderSpinner = (): JSX.Element => (
    <div className={`loading-spinner ${size}`}>
      <div className="spinner-ring"></div>
      <div className="spinner-ring"></div>
      <div className="spinner-ring"></div>
    </div>
  );

  const renderDots = (): JSX.Element => (
    <div className={`loading-dots ${size}`}>
      <div className="dot"></div>
      <div className="dot"></div>
      <div className="dot"></div>
    </div>
  );

  const renderPulse = (): JSX.Element => (
    <div className={`loading-pulse ${size}`}>
      <div className="pulse-circle"></div>
    </div>
  );

  const renderBars = (): JSX.Element => (
    <div className={`loading-bars ${size}`}>
      <div className="bar"></div>
      <div className="bar"></div>
      <div className="bar"></div>
      <div className="bar"></div>
      <div className="bar"></div>
    </div>
  );

  const renderLoadingAnimation = (): JSX.Element => {
    switch (variant) {
      case 'dots':
        return renderDots();
      case 'pulse':
        return renderPulse();
      case 'bars':
        return renderBars();
      default:
        return renderSpinner();
    }
  };

  return (
    <div 
      className={`loading-container ${overlay ? 'overlay' : 'fullpage'}`}
      role="status"
      aria-live="polite"
      aria-label={message}
    >
      <div className="loading-content">
        <div 
          className="loading-animation"
          aria-hidden="true"
        >
          {renderLoadingAnimation()}
        </div>
        
        {showMessage && (
          <div className="loading-text">
            <p className="loading-message" id="loading-message">{message}</p>
          </div>
        )}
      </div>
      
      {/* Background decoration */}
      <div className="loading-background" aria-hidden="true">
        <div className="floating-particle particle-1"></div>
        <div className="floating-particle particle-2"></div>
        <div className="floating-particle particle-3"></div>
        <div className="floating-particle particle-4"></div>
        <div className="floating-particle particle-5"></div>
        <div className="floating-particle particle-6"></div>
      </div>
    </div>
  );
};

export default LoadingComponent;