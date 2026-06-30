// offscreen.js - Audio playback engine and Speech Recognition engine for Manifest V3
let currentAudio = null;
let recognition = null;
let isListening = false;
let isStarting = false;
let wakeWordEnabledGlobal = false;

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.target !== 'offscreen') return;

  try {
    if (message.type === 'PLAY_AUDIO') {
      stopAudio();
      
      const dataUrl = message.dataUrl;
      currentAudio = new Audio(dataUrl);

      // Apply speech rate playback speed
      if (message.speed) {
        currentAudio.defaultPlaybackRate = message.speed;
        currentAudio.playbackRate = message.speed;
      }

      currentAudio.onended = () => {
        chrome.runtime.sendMessage({ type: 'OFFSCREEN_AUDIO_ENDED' });
      };

      currentAudio.onerror = (e) => {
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
    } else if (message.type === 'START_RECOGNITION') {
      startRecognition(message.lang, message.wakeWordEnabled);
    } else if (message.type === 'STOP_RECOGNITION') {
      stopRecognition();
    } else if (message.type === 'UPDATE_WAKE_WORD') {
      wakeWordEnabledGlobal = !!message.wakeWordEnabled;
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

// Speech Recognition API Wrapper
function startRecognition(lang, wakeWordEnabled) {
  wakeWordEnabledGlobal = !!wakeWordEnabled;

  if (isListening || isStarting) {
    console.log("Speech recognition is already running or starting in offscreen document.");
    return;
  }

  if (!recognition) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      chrome.runtime.sendMessage({
        type: 'VOICE_LISTEN_ERROR',
        error: 'Speech recognition API not supported in this browser context.'
      });
      return;
    }
    
    recognition = new SpeechRecognition();
    recognition.continuous = false; // We process commands phrase-by-phrase
    recognition.interimResults = false;

    recognition.onstart = () => {
      isListening = true;
      isStarting = false;
      chrome.runtime.sendMessage({ type: 'VOICE_LISTEN_START' });
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript;
      if (transcript && transcript.trim().length > 0) {
        chrome.runtime.sendMessage({
          type: 'VOICE_LISTEN_RESULT',
          transcript: transcript.trim()
        });
      }
    };

    recognition.onerror = (event) => {
      console.warn("Offscreen Speech Recognition Error:", event.error);
      isListening = false;
      isStarting = false;
      chrome.runtime.sendMessage({
        type: 'VOICE_LISTEN_ERROR',
        error: event.error
      });
    };

    recognition.onend = () => {
      isListening = false;
      isStarting = false;
      chrome.runtime.sendMessage({ type: 'VOICE_LISTEN_END' });
      
      // Auto-restart loop if wake word is active
      if (wakeWordEnabledGlobal) {
        setTimeout(() => {
          if (wakeWordEnabledGlobal && !isListening && !isStarting) {
            executeStart();
          }
        }, 400); // 400ms delay to allow browser media APIs to settle
      }
    };
  }

  recognition.lang = lang || 'en-US';

  // Request microphone permission explicitly via getUserMedia to resolve Manifest V3 permissions
  isStarting = true;
  navigator.mediaDevices.getUserMedia({ audio: true })
    .then((stream) => {
      // Release microphone tracks immediately to allow SpeechRecognition to capture it
      stream.getTracks().forEach(track => track.stop());
      executeStart();
    })
    .catch((err) => {
      console.error("Microphone permission denied inside offscreen:", err);
      isStarting = false;
      isListening = false;
      chrome.runtime.sendMessage({
        type: 'VOICE_LISTEN_ERROR',
        error: 'not-allowed'
      });
    });
}

function executeStart() {
  if (!recognition) return;
  try {
    isStarting = true;
    recognition.start();
  } catch (err) {
    isStarting = false;
    isListening = false;
    console.error("Failed to start SpeechRecognition:", err);
    chrome.runtime.sendMessage({
      type: 'VOICE_LISTEN_ERROR',
      error: err.message
    });
  }
}

function stopRecognition() {
  wakeWordEnabledGlobal = false;
  isStarting = false;
  if (recognition) {
    try {
      recognition.stop();
    } catch (err) {
      console.error("Error stopping speech recognition:", err);
    }
  }
  isListening = false;
}
