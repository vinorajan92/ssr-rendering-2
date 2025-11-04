import { renderToString } from "react-dom/server";
import App from "./App";
import "./index.css";
import "./App.css";
import type { RenderFunction, RenderResult, AppConfig } from "./types";

export const render: RenderFunction = async (configUrl?: string): Promise<RenderResult> => {
  try {
    console.log("SSR render called with configUrl:", configUrl);
    
    if (!configUrl) {
      console.log("No configUrl provided, using fallback config");
      // Use fallback config when no URL is provided
      const fallbackConfig: AppConfig = {
        branding: { 
          name: "Demo App",
          theme: {
            primary: "#667eea",
            text: "#333333", 
            background: "#ffffff"
          }
        },
        vertical: "salon",
        layout: { flow: ["service"] },
        catalog: [
          {
            id: "1",
            name: "Demo Service",
            price: 50,
            durationMinutes: 30,
            type: "service"
          }
        ],
        copy: { cta: "Book Now" }
      };
      
      const html = renderToString(<App config={fallbackConfig} />);
      
      return {
        html,
        config: fallbackConfig
      };
    }

    console.log("Fetching config from:", configUrl);
    const configResponse = await fetch(configUrl);

    if (!configResponse.ok) {
      throw new Error(`Failed to fetch config: ${configResponse.status}`);
    }
    
    const config: AppConfig = await configResponse.json();
    // You can also fetch additional data if needed
    // const additionalData = await fetch(`http://localhost:5050/api/data/${configId}`);
    
    // Render the app with the fetched config
    const html = renderToString(<App config={config} />);
    console.log(html);
    
    return {
      html,
      config, // Return config so it can be serialized and sent to client
    };
  } catch (error) {
    console.error('Error in server-side rendering:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    
    // Fallback to default config or error state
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
    
    const html = renderToString(<App config={fallbackConfig} />);
    
    return {
      html,
      config: fallbackConfig,
      error: errorMessage
    };
  }
};