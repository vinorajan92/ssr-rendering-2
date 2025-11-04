import ReactDOM from "react-dom/client";
import App from "./App";
import type { AppConfig } from "./types";

// Extend the global Window interface
declare global {
  interface Window {
    __INITIAL_STATE__?: AppConfig;
  }
}

const initialConfig: AppConfig | null = window.__INITIAL_STATE__ || null;

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Root element not found");
}

if (initialConfig) {
  ReactDOM.hydrateRoot(rootElement, <App config={initialConfig} />);
} else {
  // Fallback for development or when no initial state is provided
  const fallbackConfig: AppConfig = {
    branding: { 
      name: "Default App",
      theme: {
        primary: "#667eea",
        text: "#333333",
        background: "#ffffff"
      }
    },
    vertical: "salon",
    layout: { flow: ["service"] },
    catalog: [],
    copy: { cta: "Book Now" }
  };
  
  ReactDOM.hydrateRoot(rootElement, <App config={fallbackConfig} />);
}