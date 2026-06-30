// background.js - Master Service Worker for Inclusive Web Assistant
// Coordinates configuration, TTS playback, tab Speech Recognition, and AI intent parsing.

importScripts('config.js');
importScripts('voiceManager.js');

// Initialize keys on start
chrome.runtime.onInstalled.addListener(() => {
  Config.load();
});

// Cache variables for player state
let isVoiceActive = false;

// Broadcast status helper to update the popup UI
function broadcastVoiceStatus(status, errorInfo = "") {
  try {
    chrome.runtime.sendMessage({
      type: 'VOICE_STATUS',
      status: status,
      error: errorInfo
    }, () => {
      const err = chrome.runtime.lastError;
    });
  } catch (e) {}
}

// Robust tab communication helper with automatic injection fallback
function safeSendMessage(tabId, message, callback) {
  if (!tabId) {
    if (callback) callback(null);
    return;
  }
  try {
    chrome.tabs.sendMessage(tabId, { action: 'PING' }, (pingResponse) => {
      const pingError = chrome.runtime.lastError;
      if (pingError || !pingResponse || pingResponse.result !== 'PONG') {
        // Tab exists but content script is inactive (e.g. newly loaded or navigated)
        chrome.scripting.executeScript({
          target: { tabId: tabId },
          files: ['content/content.js']
        }, () => {
          const injectErr = chrome.runtime.lastError;
          if (injectErr) {
            if (callback) callback(null);
            return;
          }
          chrome.scripting.insertCSS({
            target: { tabId: tabId },
            files: ['content/content.css']
          }, () => {
            const cssErr = chrome.runtime.lastError;
            try {
              chrome.tabs.sendMessage(tabId, message, (response) => {
                const sendErr = chrome.runtime.lastError;
                if (callback) callback(response);
              });
            } catch (e) {
              if (callback) callback(null);
            }
          });
        });
      } else {
        // Content script is active, send direct message
        try {
          chrome.tabs.sendMessage(tabId, message, (response) => {
            const sendErr = chrome.runtime.lastError;
            if (callback) callback(response);
          });
        } catch (e) {
          if (callback) callback(null);
        }
      }
    });
  } catch (err) {
    if (callback) callback(null);
  }
}

// Speech recognition output parser
async function handleSpeechTranscript(transcript) {
  try {
    await Config.load();
    const data = await chrome.storage.local.get(['preferred_language', 'wake_word_enabled']);
    const extLang = data.preferred_language || 'English';
    const wakeWordEnabled = !!data.wake_word_enabled;
    const clean = transcript.toLowerCase();

    if (wakeWordEnabled) {
      const triggers = ["hey access", "access", "okay access", "ok access"];
      let matchedTrigger = false;
      let command = transcript;

      for (const trigger of triggers) {
        if (clean.includes(trigger)) {
          matchedTrigger = true;
          const idx = clean.indexOf(trigger);
          command = transcript.substring(idx + trigger.length).trim();
          break;
        }
      }

      if (matchedTrigger) {
        if (command.length > 0) {
          processVoiceCommand(command, extLang);
        } else {
          // Speak wake word greeting
          let responseText = "Yes, I am listening.";
          if (extLang === 'Marathi') responseText = "होय, मी ऐकत आहे.";
          else if (extLang === 'Hindi') responseText = "जी, मैं सुन रहा हूँ।";
          
          startPlayback(responseText, extLang);
          broadcastVoiceStatus('listening');
        }
      }
    } else {
      processVoiceCommand(transcript, extLang);
    }
  } catch (err) {
    console.error("Error in handleSpeechTranscript:", err);
  }
}

// Processes the natural language query, calls Gemini API, handles action execution and voice playback.
async function processVoiceCommand(command, extLang) {
  // Update status to Thinking
  broadcastVoiceStatus('thinking');

  chrome.runtime.sendMessage({
    type: 'VOICE_RESULT',
    text: command
  }, () => {
    const err = chrome.runtime.lastError;
  });

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    let pageText = "No page content available";
    if (tab && tab.id) {
      await new Promise((resolve) => {
        safeSendMessage(tab.id, { action: 'GET_PAGE_TEXT' }, (response) => {
          if (response && response.success) {
            pageText = response.result || "No page content available";
          }
          resolve();
        });
      });
    }

    // Call Gemini Agent Router
    handleGeminiCall(command, pageText, (apiResponse) => {
      if (apiResponse && apiResponse.success) {
        startPlayback(apiResponse.text, extLang);
        chrome.runtime.sendMessage({
          type: 'VOICE_RESPONSE',
          text: apiResponse.text
        }, () => {
          const err = chrome.runtime.lastError;
        });
      } else {
        const errorReply = apiResponse ? apiResponse.text : "An unexpected AI connection error occurred.";
        startPlayback(errorReply, extLang);
        chrome.runtime.sendMessage({
          type: 'VOICE_RESPONSE',
          text: errorReply
        }, () => {
          const err = chrome.runtime.lastError;
        });
      }
    });

  } catch (err) {
    console.error("Error in processVoiceCommand:", err);
    broadcastVoiceStatus('ready');
  }
}

// Single Consolidated chrome.runtime.onMessage Handler
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  try {
    // 1. Offscreen Audio and Content Recognition Events
    if (message.type === 'OFFSCREEN_AUDIO_STARTED') {
      isVoicePlaying = true;
      isVoicePaused = false;
      broadcastPlayerState('speaking', 'Reading...');
      broadcastVoiceStatus('speaking');
    } else if (message.type === 'OFFSCREEN_AUDIO_PAUSED') {
      isVoicePaused = true;
      broadcastPlayerState('paused', 'Paused');
      broadcastVoiceStatus('ready');
    } else if (message.type === 'OFFSCREEN_AUDIO_RESUMED') {
      isVoicePlaying = true;
      isVoicePaused = false;
      broadcastPlayerState('speaking', 'Reading...');
      broadcastVoiceStatus('speaking');
    } else if (message.type === 'OFFSCREEN_AUDIO_STOPPED') {
      isVoicePlaying = false;
      isVoicePaused = false;
      broadcastPlayerState('stopped');
      broadcastVoiceStatus('ready');
    } else if (message.type === 'OFFSCREEN_AUDIO_ENDED') {
      if (isVoicePlaying && !isVoicePaused) {
        advanceNextQueue();
      }
    } else if (message.type === 'OFFSCREEN_AUDIO_ERROR') {
      console.warn("ElevenLabs audio stream error. Falling back to local synthesis:", message.error);
      if (queueIndex >= 0 && queueIndex < queueItems.length) {
        playFallbackLocalTTS(queueItems[queueIndex]);
      }
    } else if (message.type === 'VOICE_LISTEN_START') {
      broadcastVoiceStatus('listening');
    } else if (message.type === 'VOICE_LISTEN_END') {
      broadcastVoiceStatus('ready');
    } else if (message.type === 'VOICE_LISTEN_ERROR') {
      broadcastVoiceStatus('error', message.error);
    } else if (message.type === 'VOICE_LISTEN_RESULT') {
      handleSpeechTranscript(message.transcript);
    }

    // 2. Control workflow signals from popup
    else if (message.type === 'START_RECOGNITION') {
      // Clean up recognition on all tabs first to prevent multiple engines running
      chrome.tabs.query({}, (allTabs) => {
        for (const t of allTabs) {
          if (t.id) {
            chrome.tabs.sendMessage(t.id, { action: 'STOP_RECOGNITION' }, () => {
              const err = chrome.runtime.lastError;
            });
          }
        }

        // Start recognition on the active tab
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          if (tabs && tabs[0] && tabs[0].id) {
            // Verify tab is not a chrome system page (chrome://, chrome.google.com etc)
            const url = tabs[0].url || "";
            if (url.startsWith("chrome://") || url.startsWith("https://chrome.google.com")) {
              broadcastVoiceStatus('error', 'not-supported-page');
              return;
            }

            safeSendMessage(tabs[0].id, {
              action: 'START_RECOGNITION',
              data: {
                lang: message.lang,
                wakeWordEnabled: message.wakeWordEnabled
              }
            }, (res) => {
              if (!res || !res.success) {
                broadcastVoiceStatus('error', 'not-supported-page');
              }
            });
          } else {
            broadcastVoiceStatus('error', 'no-active-tab');
          }
        });
      });
      sendResponse({ status: 'starting' });
      return true;
    } else if (message.type === 'STOP_RECOGNITION') {
      chrome.tabs.query({}, (allTabs) => {
        for (const t of allTabs) {
          if (t.id) {
            chrome.tabs.sendMessage(t.id, { action: 'STOP_RECOGNITION' }, () => {
              const err = chrome.runtime.lastError;
            });
          }
        }
      });
      sendResponse({ status: 'stopping' });
      return true;
    } else if (message.type === 'SPEAK') {
      handleSpeakRequest(message.text, sendResponse);
      return true;
    } else if (message.type === 'SPEAK_FORCE') {
      startPlayback(message.text, message.forceLang);
      sendResponse({ status: 'speaking' });
    } else if (message.type === 'STOP') {
      stopPlayback();
      sendResponse({ status: 'stopped' });
    } else if (message.type === 'PAUSE') {
      pausePlayback();
      sendResponse({ status: 'paused' });
    } else if (message.type === 'RESUME') {
      resumePlayback();
      sendResponse({ status: 'resumed' });
    } else if (message.type === 'NEXT') {
      advanceNextQueue();
      sendResponse({ status: 'next' });
    } else if (message.type === 'PREV') {
      retreatPrevQueue();
      sendResponse({ status: 'prev' });
    } else if (message.type === 'GET_TTS_STATUS') {
      sendResponse({
        status: isVoicePaused ? 'paused' : (isVoicePlaying ? 'speaking' : 'stopped'),
        index: queueIndex,
        total: queueItems.length
      });
    } else if (message.type === 'VALIDATE_KEY') {
      validateGeminiKey(message.key, sendResponse);
      return true;
    } else if (message.type === 'GEMINI_CALL') {
      handleGeminiCall(message.prompt, message.context, sendResponse);
      return true;
    } else if (message.type === 'CHECK_TTS_ACTIVE_COMMAND') {
      if (isVoicePlaying) {
        if (message.code === 'Space') {
          if (isVoicePaused) resumePlayback();
          else pausePlayback();
        } else if (message.code === 'Escape') {
          stopPlayback();
        } else if (message.code === 'ArrowDown') {
          advanceNextQueue();
        } else if (message.code === 'ArrowUp') {
          retreatPrevQueue();
        }
        sendResponse({ success: true });
      } else {
        sendResponse({ success: false });
      }
    }
  } catch (err) {
    console.error("Background consolidated listener error:", err.message);
  }
  return true;
});

// Clean up Speech Recognition across all tabs if switching tabs
chrome.tabs.onActivated.addListener(() => {
  chrome.tabs.query({}, (allTabs) => {
    for (const t of allTabs) {
      if (t.id) {
        chrome.tabs.sendMessage(t.id, { action: 'STOP_RECOGNITION' }, () => {
          const err = chrome.runtime.lastError;
        });
      }
    }
  });
  broadcastVoiceStatus('ready');
});

// Compare languages before starting speech
async function handleSpeakRequest(text, sendResponse) {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.id) {
      sendResponse({ status: 'error', error: 'No active tab' });
      return;
    }

    const data = await chrome.storage.local.get(['preferred_language']);
    const extLang = data.preferred_language || 'English';

    safeSendMessage(tab.id, { action: 'DETECT_LANG' }, (response) => {
      const pingError = chrome.runtime.lastError;
      const webpageLang = (response && response.success) ? response.result : 'English';

      let isMismatch = false;
      if (webpageLang === 'Hindi' && extLang !== 'Hindi') isMismatch = true;
      if (webpageLang === 'Marathi' && extLang !== 'Marathi') isMismatch = true;
      if (webpageLang === 'Devanagari' && extLang === 'English') isMismatch = true;

      if (isMismatch) {
        chrome.runtime.sendMessage({
          type: 'TTS_PROMPT_LANGUAGE',
          detectedLang: webpageLang === 'Devanagari' ? 'Hindi/Marathi' : webpageLang,
          text: text
        }, () => {
          const err = chrome.runtime.lastError;
        });
        sendResponse({ status: 'prompt_needed' });
      } else {
        startPlayback(text, extLang);
        sendResponse({ status: 'speaking' });
      }
    });
  } catch (e) {
    sendResponse({ status: 'error', error: e.message });
  }
}

// Segments and triggers playback of text block
async function startPlayback(text, lang) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.id) return;

  stopPlayback();
  
  let langCode = 'en-US';
  if (lang === 'Marathi') langCode = 'mr-IN';
  else if (lang === 'Hindi') langCode = 'hi-IN';

  createQueue(text, langCode, lang, tab.id);
  
  await Config.load();
  if (Config.ELEVENLABS_API_KEY && Config.ELEVENLABS_API_KEY.trim().length > 0) {
    await ensureOffscreenDocumentActive();
  }

  playCurrentQueueItem();
}

// Bind keyboard shortcuts to content script triggers
chrome.commands.onCommand.addListener(async (command) => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.id) return;

    if (command === 'toggle-read-page') {
      if (isVoicePlaying) {
        stopPlayback();
      } else {
        safeSendMessage(tab.id, { action: 'GET_PAGE_TEXT' }, (response) => {
          if (response && response.success && response.result) {
            handleSpeakRequest(response.result, () => {});
          }
        });
      }
    } else if (command === 'toggle-contrast') {
      safeSendMessage(tab.id, { action: 'TOGGLE_CONTRAST' }, async (response) => {
        if (response && response.success) {
          await chrome.storage.local.set({ state_contrast: response.result });
        }
      });
    } else if (command === 'toggle-ruler') {
      safeSendMessage(tab.id, { action: 'TOGGLE_RULER' }, async (response) => {
        if (response && response.success) {
          await chrome.storage.local.set({ state_ruler: response.result });
        }
      });
    } else if (command === 'toggle-focus-spotlight') {
      safeSendMessage(tab.id, { action: 'TOGGLE_SPOTLIGHT' }, async (response) => {
        if (response && response.success) {
          await chrome.storage.local.set({ state_focus: response.result });
        }
      });
    }
  } catch (err) {
    console.error("Keyboard shortcut binding error:", err.message);
  }
});

// Ping key validation
async function validateGeminiKey(key, sendResponse) {
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: "ping" }] }]
      })
    });
    if (response.ok) {
      sendResponse({ success: true });
    } else {
      const errData = await response.json();
      sendResponse({ success: false, error: errData.error?.message || `HTTP ${response.status}` });
    }
  } catch (error) {
    sendResponse({ success: false, error: error.message });
  }
}

// System prompt instructing Gemini to behave like a structured Accessibility Agent
function getAgentSystemInstruction(lang) {
  return `You are AccessAI, the AI Accessibility Agent for the "Inclusive Web Assistant" extension.
Your objective is helping disabled users read, navigate, and browse websites independently.
Always analyze the webpage context provided before choosing an action.

You MUST respond ONLY with a valid JSON object matching the following structure:
{
  "action": "ACTION_NAME",
  "data": { "term": "optional payload" },
  "reply": "Clear, short response spoken to the user in their preferred language."
}

Available actions are:
- "READ_PAGE" (read the webpage context text aloud)
- "STOP" (stop reading or speaking)
- "PAUSE" (pause reading)
- "RESUME" (resume reading)
- "SCROLL_DOWN" (scroll page down)
- "SCROLL_UP" (scroll page up)
- "GO_TO_TOP" (scroll to the top of the page)
- "TOGGLE_CONTRAST" (toggle high contrast colors)
- "TOGGLE_DYSLEXIA" (toggle dyslexia font layout)
- "TOGGLE_SPOTLIGHT" (toggle focus mode spotlight)
- "TOGGLE_LARGE_TEXT" (toggle text size)
- "TOGGLE_RULER" (toggle reading ruler)
- "TOGGLE_SPACING" (toggle line spacing)
- "TOGGLE_HIGHLIGHTS" (toggle cursor highlights)
- "DESCRIBE_IMAGE" (describe page images)
- "FILL_FORM" (explain page form fields)
- "FIND_BUTTON" (locate button or field on page, pass term in data: {"term": "login"})
- "CLICK_ELEMENT" (click element or button on page, pass term in data: {"term": "continue"})
- "OPEN_LINK" (open link, pass link term in data: {"term": "about page"})
- "NONE" (general greeting/conversation response)

Always keep the "reply" short, supportive, accessible, and spoken in: ${lang}.`;
}

function cleanJSONString(str) {
  let cleaned = str.trim();
  if (cleaned.startsWith('```json')) cleaned = cleaned.substring(7);
  else if (cleaned.startsWith('```')) cleaned = cleaned.substring(3);
  if (cleaned.endsWith('```')) cleaned = cleaned.substring(0, cleaned.length - 3);
  return cleaned.trim();
}

// Executes accessibility action in the active page DOM
async function executeAgentAction(action, dataVal = {}) {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.id) return;
    
    if (action === 'STOP') {
      stopPlayback();
      return;
    }
    if (action === 'PAUSE') {
      pausePlayback();
      return;
    }
    if (action === 'RESUME') {
      resumePlayback();
      return;
    }

    if (action === 'READ_PAGE') {
      safeSendMessage(tab.id, { action: 'GET_PAGE_TEXT' }, (response) => {
        if (response && response.success && response.result) {
          handleSpeakRequest(response.result, () => {});
        }
      });
      return;
    }

    if (action === 'DESCRIBE_IMAGE') {
      safeSendMessage(tab.id, { action: 'GET_IMAGES_DESC' }, (res) => {
        const details = (res && res.success) ? res.result : "No image descriptions found.";
        handleGeminiCall("Describe the images on this page based on details.", details, () => {});
      });
      return;
    }

    if (action === 'FILL_FORM') {
      safeSendMessage(tab.id, { action: 'GET_FORM_DESC' }, (response) => {
        if (response && response.success && response.result) {
          handleGeminiCall("Explain this form and guide me on how to fill it.", response.result, () => {});
        }
      });
      return;
    }

    // Direct toggles & styles
    const storageUpdates = {};
    if (action === 'TOGGLE_CONTRAST') storageUpdates.state_contrast = dataVal.state !== undefined ? dataVal.state : true;
    else if (action === 'TOGGLE_RULER') storageUpdates.state_ruler = dataVal.state !== undefined ? dataVal.state : true;
    else if (action === 'TOGGLE_SPOTLIGHT') storageUpdates.state_focus = dataVal.state !== undefined ? dataVal.state : true;
    else if (action === 'TOGGLE_LARGE_TEXT') storageUpdates.state_large_text = dataVal.state !== undefined ? dataVal.state : true;
    else if (action === 'TOGGLE_DYSLEXIA') storageUpdates.state_dyslexia = dataVal.state !== undefined ? dataVal.state : true;
    else if (action === 'TOGGLE_HIGHLIGHTS') storageUpdates.state_highlight = dataVal.state !== undefined ? dataVal.state : true;
    else if (action === 'TOGGLE_SPACING') storageUpdates.state_spacing = dataVal.state !== undefined ? dataVal.state : true;
    
    if (Object.keys(storageUpdates).length > 0) {
      const keys = Object.keys(storageUpdates);
      const currentData = await chrome.storage.local.get(keys);
      for (const k of keys) {
        if (dataVal.state === undefined) {
          storageUpdates[k] = !currentData[k];
        }
      }
      await chrome.storage.local.set(storageUpdates);
      dataVal.state = storageUpdates[keys[0]];
    }

    safeSendMessage(tab.id, { action: action, data: dataVal }, () => {
      const err = chrome.runtime.lastError;
    });

  } catch (err) {
    console.error("Error executing agent action:", err);
  }
}

// Parses LLM output and executes detected actions
async function parseAndExecuteAgentCommand(responseText) {
  let replyText = responseText;
  try {
    const cleaned = cleanJSONString(responseText);
    const parsed = JSON.parse(cleaned);
    if (parsed && parsed.action) {
      await executeAgentAction(parsed.action, parsed.data || {});
      replyText = parsed.reply || "";
    }
  } catch (e) {
    // Non-JSON backup commands parser
    const cmdMatch = responseText.match(/^\[COMMAND:\s*([^\]]+)\]\s*(.*)/s);
    if (cmdMatch) {
      const commandAction = cmdMatch[1].trim();
      const cleanReplyText = cmdMatch[2].trim();
      let action = commandAction;
      let dataVal = {};
      if (commandAction.includes(':')) {
        const parts = commandAction.split(':');
        action = parts[0].trim();
        dataVal = { term: parts.slice(1).join(':').trim() };
      }
      await executeAgentAction(action, dataVal);
      replyText = cleanReplyText;
    }
  }
  return replyText;
}

// Remote Gemini API Integration
async function handleGeminiCall(prompt, context, sendResponse) {
  try {
    await Config.load();
    const data = await chrome.storage.local.get(['gemini_api_key', 'preferred_language']);
    const apiKey = Config.GEMINI_API_KEY || data.gemini_api_key || "";
    const lang = data.preferred_language || 'English';

    if (!apiKey) {
      // Fallback response generator if API key is missing
      const fallbackMsg = getFallbackResponse(prompt, context, lang);
      const cleanText = await parseAndExecuteAgentCommand(fallbackMsg);
      sendResponse({ success: true, text: cleanText });
      return;
    }

    const systemInstruction = getAgentSystemInstruction(lang);
    const requestBody = {
      contents: [
        {
          role: "user",
          parts: [
            { text: `CONTEXT OF THE WEBPAGE USER IS CURRENTLY VIEWING:\n\n${context}` },
            { text: `USER QUESTION / COMMAND:\n\n${prompt}` }
          ]
        }
      ],
      systemInstruction: {
        parts: [{ text: systemInstruction }]
      },
      generationConfig: {
        maxOutputTokens: 350,
        temperature: 0.35
      }
    };

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const result = await response.json();
    const replyText = result.candidates?.[0]?.content?.parts?.[0]?.text || "I'm sorry, I couldn't understand that command.";
    const cleanText = await parseAndExecuteAgentCommand(replyText);
    sendResponse({ success: true, text: cleanText });

  } catch (error) {
    console.error("Gemini API error, running local fallback logic:", error);
    const lang = (await chrome.storage.local.get(['preferred_language'])).preferred_language || 'English';
    const fallbackMsg = getFallbackResponse(prompt, context, lang);
    const cleanText = await parseAndExecuteAgentCommand(fallbackMsg);
    sendResponse({ success: true, text: cleanText });
  }
}

// Generate intelligent local fallbacks if Gemini API Key is missing or network fails
function getFallbackResponse(prompt, context, lang) {
  const query = prompt.toLowerCase().trim();
  const isMarathi = lang === 'Marathi';
  const isHindi = lang === 'Hindi';
  
  if (query.includes('scroll down') || query.includes('नीचे करो') || query.includes('खाली स्क्रोल')) {
    return `[COMMAND: SCROLL_DOWN] ${isMarathi ? "मी खाली स्क्रोल करत आहे." : (isHindi ? "मैं नीचे स्क्रॉल कर रहा हूँ।" : "Scrolling down the page.")}`;
  }
  if (query.includes('scroll up') || query.includes('ऊपर करो') || query.includes('वर स्क्रोल')) {
    return `[COMMAND: SCROLL_UP] ${isMarathi ? "मी वर स्क्रोल करत आहे." : (isHindi ? "मैं ऊपर स्क्रॉल कर रहा हूँ।" : "Scrolling up the page.")}`;
  }
  if (query.includes('go to top') || query.includes('ऊपर जाओ') || query.includes('वर जा')) {
    return `[COMMAND: GO_TO_TOP] ${isMarathi ? "मी वर जात आहे." : (isHindi ? "मैं ऊपर जा रहा हूँ।" : "Scrolling to the top.")}`;
  }
  if (query.includes('contrast') || query.includes('कंट्रास्ट') || query.includes('काँट्रॅस्ट')) {
    return `[COMMAND: TOGGLE_CONTRAST] ${isMarathi ? "मी हाय कंट्रास्ट मोड बदलत आहे." : (isHindi ? "मैं हाई कंट्रास्ट मोड बदल रहा हूँ।" : "Toggling high contrast mode.")}`;
  }
  if (query.includes('dyslexia') || query.includes('डिस्लेक्सिया')) {
    return `[COMMAND: TOGGLE_DYSLEXIA] ${isMarathi ? "मी डिस्लेक्सिया मोड बदलत आहे." : (isHindi ? "मैं डिस्लेक्सिया मोड बदल रहा हूँ।" : "Toggling dyslexia font.")}`;
  }
  if (query.includes('focus') || query.includes('फोकस')) {
    return `[COMMAND: TOGGLE_SPOTLIGHT] ${isMarathi ? "मी फोकस मोड बदलत आहे." : (isHindi ? "मैं फोकस मोड बदल रहा हूँ।" : "Toggling focus mode.")}`;
  }
  if (query.includes('ruler') || query.includes('रूलर') || query.includes('मोजपट्टी')) {
    return `[COMMAND: TOGGLE_RULER] ${isMarathi ? "मी रीडिंग रुलर बदलत आहे." : (isHindi ? "मैं रीडिंग रूलर बदल रहा हूँ।" : "Toggling reading ruler.")}`;
  }
  if (query.includes('large text') || query.includes('बड़ा फॉन्ट') || query.includes('मोठी अक्षरे')) {
    return `[COMMAND: TOGGLE_LARGE_TEXT] ${isMarathi ? "मी अक्षरांचा आकार बदलत आहे." : (isHindi ? "मैं अक्षरों का आकार बदल रहा हूँ।" : "Toggling large text size.")}`;
  }
  if (query.includes('read') || query.includes('वाच') || query.includes('पढ़')) {
    return `[COMMAND: READ_PAGE] ${isMarathi ? "मी पान वाचायला सुरुवात करत आहे." : (isHindi ? "मैं पृष्ठ पढ़ना शुरू कर रहा हूँ।" : "I am starting to read this page for you.")}`;
  }
  
  if (query.includes('summary') || query.includes('explain') || query.includes('about') || 
      query.includes('समजलं नाही') || query.includes('समजाव') || query.includes('क्या है') || query.includes('बताओ')) {
    const lines = context.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    const title = lines[0] || "this webpage";
    const bulletPoints = lines.slice(1, 5).map(line => `• ${line}`).join('\n');
    
    if (isMarathi) {
      return `हे पान "${title}" बद्दल आहे. मुख्य मुद्दे खालीलप्रमाणे आहेत:\n\n${bulletPoints}`;
    }
    if (isHindi) {
      return `यह पृष्ठ "${title}" के बारे में है। मुख्य बिंदु इस प्रकार हैं:\n\n${bulletPoints}`;
    }
    return `This page is about "${title}". Here are some key points:\n\n${bulletPoints}`;
  }

  if (isMarathi) return "मला समजले. मी तुमच्यासाठी ही क्रिया करत आहे.";
  if (isHindi) return "मुझे समझ आ गया। मैं आपके लिए यह क्रिया कर रहा हूँ।";
  return "I understand. I am performing this action for you.";
}
