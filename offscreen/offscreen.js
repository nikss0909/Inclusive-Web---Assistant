// offscreen.js - Handles raw audio playback (ElevenLabs data URLs, pause, resume, stop) for Manifest V3.
// This document is strictly dedicated to audio playback. Speech Recognition runs in the page content script.

let currentAudio = null;

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.target !== 'offscreen') return;

  try {
    if (message.type === 'PLAY_AUDIO') {
      stopAudio();
      
      const dataUrl = message.dataUrl;
      currentAudio = new Audio(dataUrl);

      // Apply speech speed multipliers
      if (message.speed) {
        currentAudio.defaultPlaybackRate = message.speed;
        currentAudio.playbackRate = message.speed;
      }

      currentAudio.onended = () => {
        chrome.runtime.sendMessage({ type: 'OFFSCREEN_AUDIO_ENDED' });
      };

      currentAudio.onerror = () => {
        chrome.runtime.sendMessage({ 
          type: 'OFFSCREEN_AUDIO_ERROR', 
          error: (currentAudio && currentAudio.error) ? currentAudio.error.message : 'Error playing audio' 
        });
      };

      currentAudio.play().then(() => {
        chrome.runtime.sendMessage({ type: 'OFFSCREEN_AUDIO_STARTED' });
      }).catch((err) => {
        chrome.runtime.sendMessage({ type: 'OFFSCREEN_AUDIO_ERROR', error: err.message });
      });

    } else if (message.type === 'PAUSE_AUDIO') {
      if (currentAudio && !currentAudio.paused) {
        currentAudio.pause();
        chrome.runtime.sendMessage({ type: 'OFFSCREEN_AUDIO_PAUSED' });
      }
    } else if (message.type === 'RESUME_AUDIO') {
      if (currentAudio && currentAudio.paused) {
        currentAudio.play().then(() => {
          chrome.runtime.sendMessage({ type: 'OFFSCREEN_AUDIO_RESUMED' });
        }).catch((err) => {
          chrome.runtime.sendMessage({ type: 'OFFSCREEN_AUDIO_ERROR', error: err.message });
        });
      }
    } else if (message.type === 'STOP_AUDIO') {
      stopAudio();
    } else if (message.type === 'SET_SPEED') {
      if (currentAudio && message.speed) {
        currentAudio.playbackRate = message.speed;
      }
    }
  } catch (err) {
    chrome.runtime.sendMessage({ type: 'OFFSCREEN_AUDIO_ERROR', error: err.message });
  }
});

function stopAudio() {
  if (currentAudio) {
    try {
      currentAudio.pause();
    } catch (e) {}
    currentAudio.src = '';
    currentAudio = null;
    chrome.runtime.sendMessage({ type: 'OFFSCREEN_AUDIO_STOPPED' });
  }
}
