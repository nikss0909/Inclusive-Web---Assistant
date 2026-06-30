// voiceManager.js - Separate module to handle voice selection, ElevenLabs TTS API, local TTS fallback, queue management, caching, and highlighting triggers.

const VOICE_CACHE = new Map(); // Simple session-based audio cache

const ELEVENLABS_VOICE_IDS = {
  male: 'pNInz6obpgHs5162wdla',    // Adam (Professional Multilingual)
  female: '21m00Tcm4TlvDq8ikWAM'   // Rachel (Friendly Multilingual)
};

const ELEVENLABS_STYLE_SETTINGS = {
  Friendly: { stability: 0.5, similarity_boost: 0.8, style: 0.4, use_speaker_boost: true },
  Professional: { stability: 0.75, similarity_boost: 0.85, style: 0.1, use_speaker_boost: true },
  Calm: { stability: 0.9, similarity_boost: 0.85, style: 0.0, use_speaker_boost: true },
  Expressive: { stability: 0.35, similarity_boost: 0.95, style: 0.8, use_speaker_boost: true }
};

// Queue state managers
let queueItems = [];
let queueIndex = -1;
let currentLanguageCode = 'en-US';
let currentWebpageLanguage = 'English';
let isVoicePlaying = false;
let isVoicePaused = false;
let currentTabId = null;

// Settings retrieved from storage
let voiceGender = 'female';
let voiceSpeedPreset = 'normal'; // 'slow', 'normal', 'fast'
let voiceStyle = 'Friendly';
let elevenLabsApiKey = '';

// Retrieve numeric rate multiplier from preset
function getSpeedMultiplier() {
  if (voiceSpeedPreset === 'slow') return 0.8;
  if (voiceSpeedPreset === 'fast') return 1.35;
  return 1.0; // normal
}

// Convert ArrayBuffer to Base64 Data URL
function arrayBufferToBase64DataUrl(buffer) {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 = btoa(binary);
  return `data:audio/mp3;base64,${base64}`;
}

// Ensure offscreen document is active for raw audio playback and speech recognition
async function ensureOffscreenDocumentActive() {
  try {
    const existingContexts = await chrome.runtime.getContexts({});
    const offscreenDocument = existingContexts.find(
      (c) => c.contextType === 'OFFSCREEN_DOCUMENT'
    );
    if (!offscreenDocument) {
      await chrome.offscreen.createDocument({
        url: 'offscreen/offscreen.html',
        reasons: ['AUDIO_PLAYBACK', 'USER_MEDIA'],
        justification: 'Play Text-to-Speech audio streams and handle speech recognition'
      });
    }
  } catch (e) {
    // Fallback if getContexts is not supported (create directly and catch if exists)
    try {
      await chrome.offscreen.createDocument({
        url: 'offscreen/offscreen.html',
        reasons: ['AUDIO_PLAYBACK', 'USER_MEDIA'],
        justification: 'Play Text-to-Speech audio streams and handle speech recognition'
      });
    } catch (err) {}
  }
}

// Send control messages to offscreen document
async function sendToOffscreen(message) {
  await ensureOffscreenDocumentActive();
  try {
    chrome.runtime.sendMessage({ target: 'offscreen', ...message });
  } catch (e) {
    console.log("Offscreen message failed:", e.message);
  }
}

// Split page text into sentences/paragraphs
function createQueue(text, langCode, webpageLang, tabId) {
  currentTabId = tabId;
  currentLanguageCode = langCode;
  currentWebpageLanguage = webpageLang;

  // Split by paragraph blocks or sentences
  if (!text) {
    queueItems = [];
    queueIndex = -1;
    return;
  }

  // Segment text into sentences/paragraphs
  const blocks = text.split(/[।\n]+/).map(b => b.trim()).filter(b => b.length > 5);
  queueItems = blocks;
  queueIndex = 0;
  isVoicePaused = false;
  isVoicePlaying = false;
}

// Trigger highlights on page for current item
function triggerPageHighlight(text) {
  if (currentTabId) {
    try {
      chrome.tabs.sendMessage(currentTabId, { action: 'PING' }, (pong) => {
        const err = chrome.runtime.lastError;
        if (!err && pong && pong.result === 'PONG') {
          chrome.tabs.sendMessage(currentTabId, { action: 'HIGHLIGHT_TEXT', data: { text: text } }, () => {
            const sendErr = chrome.runtime.lastError;
          });
        }
      });
    } catch (e) {}
  }
}

// Clear highlights on page
function clearPageHighlight() {
  if (currentTabId) {
    try {
      chrome.tabs.sendMessage(currentTabId, { action: 'PING' }, (pong) => {
        const err = chrome.runtime.lastError;
        if (!err && pong && pong.result === 'PONG') {
          chrome.tabs.sendMessage(currentTabId, { action: 'CLEAR_HIGHLIGHT' }, () => {
            const sendErr = chrome.runtime.lastError;
          });
        }
      });
    } catch (e) {}
  }
}

// Unified broadcast player status to update popup
function broadcastPlayerState(status, messageInfo = "") {
  try {
    chrome.runtime.sendMessage({
      type: 'TTS_STATUS',
      status: status,
      index: queueIndex,
      total: queueItems.length,
      info: messageInfo
    }, () => {
      const err = chrome.runtime.lastError;
    });
  } catch (e) {}
}

// Process current queue item with primary ElevenLabs TTS or fallback local browser SpeechSynthesis
async function playCurrentQueueItem() {
  if (queueIndex < 0 || queueIndex >= queueItems.length) {
    stopPlayback();
    return;
  }

  const textToRead = queueItems[queueIndex];
  triggerPageHighlight(textToRead);

  // Sync settings values from storage
  const data = await chrome.storage.local.get(['voice_gender', 'voice_speed_preset', 'voice_style', 'elevenlabs_api_key']);
  voiceGender = data.voice_gender || 'female';
  voiceSpeedPreset = data.voice_speed_preset || 'normal';
  voiceStyle = data.voice_style || 'Friendly';
  const defaultElevenKey = (typeof ENV !== 'undefined' ? ENV.ELEVENLABS_API_KEY : "") || "";
  elevenLabsApiKey = defaultElevenKey || data.elevenlabs_api_key || '';

  // 1. Try ElevenLabs API if key is present
  if (elevenLabsApiKey && elevenLabsApiKey.trim().length > 0) {
    broadcastPlayerState('speaking', 'Preparing Human Voice...');
    
    // Create unique cache key
    const voiceId = ELEVENLABS_VOICE_IDS[voiceGender];
    const cacheKey = `${voiceId}_${voiceStyle}_${textToRead}`;

    if (VOICE_CACHE.has(cacheKey)) {
      const cachedDataUrl = VOICE_CACHE.get(cacheKey);
      playAudioDataUrl(cachedDataUrl);
      return;
    }

    try {
      const styleConfig = ELEVENLABS_STYLE_SETTINGS[voiceStyle] || ELEVENLABS_STYLE_SETTINGS.Friendly;
      const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
        method: 'POST',
        headers: {
          'xi-api-key': elevenLabsApiKey,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          text: textToRead,
          model_id: 'eleven_multilingual_v2',
          voice_settings: styleConfig
        })
      });

      if (response.ok) {
        const buffer = await response.arrayBuffer();
        const dataUrl = arrayBufferToBase64DataUrl(buffer);
        VOICE_CACHE.set(cacheKey, dataUrl);
        playAudioDataUrl(dataUrl);
        return;
      } else {
        // Log status locally and trigger fallback
        console.log("ElevenLabs API failed, using fallback SpeechSynthesis.");
      }
    } catch (e) {
      console.log("ElevenLabs request connection failed, using fallback SpeechSynthesis.");
    }
  }

  // 2. Fallback to browser SpeechSynthesis
  playFallbackLocalTTS(textToRead);
}

// Plays Base64 data URLs via offscreen document
async function playAudioDataUrl(dataUrl) {
  isVoicePlaying = true;
  isVoicePaused = false;
  
  const speed = getSpeedMultiplier();
  await sendToOffscreen({
    type: 'PLAY_AUDIO',
    dataUrl: dataUrl,
    speed: speed
  });
  
  broadcastPlayerState('speaking', 'Reading...');
}

// Fallback to browser local SpeechSynthesis
function playFallbackLocalTTS(text) {
  isVoicePlaying = true;
  isVoicePaused = false;

  chrome.tts.stop();
  
  // Choose best local voice based on language preference
  let targetLang = currentLanguageCode;
  
  broadcastPlayerState('speaking', 'Switching to Offline Voice');

  const speedMultiplier = getSpeedMultiplier();

  chrome.tts.speak(text, {
    lang: targetLang,
    rate: speedMultiplier,
    onEvent: (event) => {
      if (event.type === 'end') {
        if (isVoicePlaying && !isVoicePaused) {
          advanceNextQueue();
        }
      } else if (event.type === 'error' || event.type === 'interrupted') {
        // Quietly ignore local SpeechSynthesis errors
      }
    }
  });
}

// Controls playback
function pausePlayback() {
  isVoicePaused = true;
  if (elevenLabsApiKey && elevenLabsApiKey.trim().length > 0) {
    sendToOffscreen({ type: 'PAUSE_AUDIO' });
  } else {
    chrome.tts.pause();
  }
  broadcastPlayerState('paused', 'Pause');
}

function resumePlayback() {
  isVoicePaused = false;
  if (elevenLabsApiKey && elevenLabsApiKey.trim().length > 0) {
    sendToOffscreen({ type: 'RESUME_AUDIO' });
  } else {
    chrome.tts.resume();
  }
  broadcastPlayerState('speaking', 'Resume');
}

function stopPlayback() {
  isVoicePlaying = false;
  isVoicePaused = false;
  clearPageHighlight();
  
  chrome.tts.stop();
  sendToOffscreen({ type: 'STOP_AUDIO' });
  
  broadcastPlayerState('stopped');
}

function advanceNextQueue() {
  if (queueIndex < queueItems.length - 1) {
    queueIndex++;
    playCurrentQueueItem();
  } else {
    stopPlayback();
  }
}

function retreatPrevQueue() {
  if (queueIndex > 0) {
    queueIndex--;
    playCurrentQueueItem();
  } else {
    // Restart current block
    playCurrentQueueItem();
  }
}
