// config.js - Centralized configuration loader for Inclusive Web Assistant.
// Automatically reads .env file on extension load to configure AI and TTS services.

const Config = {
  GEMINI_API_KEY: "",
  ELEVENLABS_API_KEY: "",
  isLoaded: false,

  async load() {
    if (this.isLoaded) return;
    
    try {
      // Fetch the .env file from the extension bundle directory
      const url = chrome.runtime.getURL('.env');
      const response = await fetch(url);
      const text = await response.text();
      
      const lines = text.split('\n');
      for (const line of lines) {
        const cleanLine = line.trim();
        if (cleanLine && !cleanLine.startsWith('#') && cleanLine.includes('=')) {
          const index = cleanLine.indexOf('=');
          const key = cleanLine.substring(0, index).trim();
          const value = cleanLine.substring(index + 1).trim();
          
          if (key === 'GEMINI_API_KEY') {
            this.GEMINI_API_KEY = value;
          } else if (key === 'ELEVENLABS_API_KEY') {
            this.ELEVENLABS_API_KEY = value;
          }
        }
      }
    } catch (error) {
      console.warn("Note: .env file not found or couldn't be parsed at runtime. Attempting fallback storage keys.", error.message);
    }

    // Fallback to local storage if keys are missing from .env
    try {
      const data = await chrome.storage.local.get(['gemini_api_key', 'elevenlabs_api_key']);
      if (!this.GEMINI_API_KEY && data.gemini_api_key) {
        this.GEMINI_API_KEY = data.gemini_api_key;
      }
      if (!this.ELEVENLABS_API_KEY && data.elevenlabs_api_key) {
        this.ELEVENLABS_API_KEY = data.elevenlabs_api_key;
      }
    } catch (err) {
      console.error("Failed to read fallback storage keys:", err.message);
    }

    this.isLoaded = true;
  }
};
