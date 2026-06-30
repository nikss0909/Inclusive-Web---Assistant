// Background service worker for Inclusive Web Assistant
// Integrates voiceManager.js, offscreen documents, language checks, and content script triggers.

importScripts('config.js');
importScripts('voiceManager.js');

// Listen for audio player and speech recognition events sent from offscreen document
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  try {
    if (message.type === 'OFFSCREEN_AUDIO_STARTED') {
      isVoicePlaying = true;
      isVoicePaused = false;
      broadcastPlayerState('speaking', 'Reading...');
    } else if (message.type === 'OFFSCREEN_AUDIO_PAUSED') {
      isVoicePaused = true;
      broadcastPlayerState('paused', 'Paused');
    } else if (message.type === 'OFFSCREEN_AUDIO_RESUMED') {
      isVoicePlaying = true;
      isVoicePaused = false;
      broadcastPlayerState('speaking', 'Reading...');
    } else if (message.type === 'OFFSCREEN_AUDIO_STOPPED') {
      isVoicePlaying = false;
      isVoicePaused = false;
      broadcastPlayerState('stopped');
    } else if (message.type === 'OFFSCREEN_AUDIO_ENDED') {
      if (isVoicePlaying && !isVoicePaused) {
        advanceNextQueue();
      }
    } else if (message.type === 'OFFSCREEN_AUDIO_ERROR') {
      console.log("ElevenLabs audio error, falling back to local TTS:", message.error);
      // Auto fallback to browser SpeechSynthesis
      if (queueIndex >= 0 && queueIndex < queueItems.length) {
        playFallbackLocalTTS(queueItems[queueIndex]);
      }
    } else if (message.type === 'VOICE_LISTEN_START') {
      broadcastVoiceStatus('listening');
    } else if (message.type === 'VOICE_LISTEN_END') {
      broadcastVoiceStatus('stopped');
    } else if (message.type === 'VOICE_LISTEN_ERROR') {
      broadcastVoiceStatus('error', message.error);
    } else if (message.type === 'VOICE_LISTEN_RESULT') {
      handleSpeechTranscript(message.transcript);
    }
  } catch (err) {
    console.log("Background offscreen message handler error:", err.message);
  }
  return true;
});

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

async function handleSpeechTranscript(transcript) {
  try {
    const data = await chrome.storage.local.get(['preferred_language', 'wake_word_enabled']);
    const extLang = data.preferred_language || 'English';
    const wakeWordEnabled = !!data.wake_word_enabled;
    const clean = transcript.toLowerCase();

    if (wakeWordEnabled) {
      if (clean.includes("hey access") || clean.includes("access") || clean.includes("okay access") || clean.includes("ok access")) {
        let command = transcript;
        const accessIndex = clean.indexOf("access");
        if (accessIndex >= 0) {
          command = transcript.substring(accessIndex + 6).trim();
        }
        if (command.length > 0) {
          processVoiceCommand(command, extLang);
        } else {
          // Just wake word, speak response
          let responseText = "Yes, I am listening.";
          if (extLang === 'Marathi') responseText = "होय, मी ऐकत आहे.";
          else if (extLang === 'Hindi') responseText = "जी, मैं सुन रहा हूँ।";
          
          startPlayback(responseText, extLang);
          
          chrome.runtime.sendMessage({
            type: 'VOICE_WAKE_WORD_TRIGGERED',
            mode: 'waiting'
          }, () => {
            const err = chrome.runtime.lastError;
          });
        }
      }
    } else {
      processVoiceCommand(transcript, extLang);
    }
  } catch (err) {
    console.error("Error in handleSpeechTranscript:", err);
  }
}

async function processVoiceCommand(command, extLang) {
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
        const errorReply = apiResponse ? apiResponse.text : "An unexpected error occurred.";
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
    chrome.runtime.sendMessage({
      type: 'VOICE_ERROR',
      error: err.message
    }, () => {
      const err = chrome.runtime.lastError;
    });
  }
}


// Robust message sender with automatic content script injection fallback
function safeSendMessage(tabId, message, callback) {
  if (!tabId) {
    if (callback) callback(null);
    return;
  }
  try {
    chrome.tabs.sendMessage(tabId, { action: 'PING' }, (pingResponse) => {
      const pingError = chrome.runtime.lastError;
      if (pingError || !pingResponse || pingResponse.result !== 'PONG') {
        // Inject content script since it's not active
        chrome.scripting.executeScript({
          target: { tabId: tabId },
          files: ['content/content.js']
        }, () => {
          const injectErr = chrome.runtime.lastError;
          if (injectErr) {
            if (callback) callback(null);
          } else {
            chrome.scripting.insertCSS({
              target: { tabId: tabId },
              files: ['content/content.css']
            }, () => {
              const cssErr = chrome.runtime.lastError; // Clear CSS injection error if any
              try {
                chrome.tabs.sendMessage(tabId, message, (response) => {
                  const sendErr = chrome.runtime.lastError;
                  if (callback) callback(response);
                });
              } catch (e) {
                if (callback) callback(null);
              }
            });
          }
        });
      } else {
        // Content script is active, send actual message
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

// Listen for messages from popup or content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  try {
    if (message.type === 'START_RECOGNITION') {
      ensureOffscreenDocumentActive().then(() => {
        sendToOffscreen({
          type: 'START_RECOGNITION',
          lang: message.lang,
          wakeWordEnabled: message.wakeWordEnabled
        });
      });
      sendResponse({ status: 'starting' });
      return true;
    } else if (message.type === 'STOP_RECOGNITION') {
      ensureOffscreenDocumentActive().then(() => {
        sendToOffscreen({
          type: 'STOP_RECOGNITION'
        });
      });
      sendResponse({ status: 'stopping' });
      return true;
    } else if (message.type === 'SPEAK') {
      handleSpeakRequest(message.text, sendResponse);
      return true; // Keep message channel open for async response
    } else if (message.type === 'SPEAK_FORCE') {
      // Force start speech bypassing language detection prompts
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
      return true; // Keep message channel open for async response
    } else if (message.type === 'GEMINI_CALL') {
      handleGeminiCall(message.prompt, message.context, sendResponse);
      return true; // Keep message channel open for async response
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
    console.log("Background message listener error handled:", err.message);
  }
  return true;
});

// Checks language mismatch before reading
async function handleSpeakRequest(text, sendResponse) {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.id) {
      sendResponse({ status: 'error', error: 'No active tab' });
      return;
    }

    const data = await chrome.storage.local.get(['preferred_language']);
    const extLang = data.preferred_language || 'English';

    // Query content script to check webpage language
    safeSendMessage(tab.id, { action: 'DETECT_LANG' }, (response) => {
      const pingError = chrome.runtime.lastError;
      const webpageLang = (response && response.success) ? response.result : 'English';

      let isMismatch = false;
      // Compare webpage language against extension language
      if (webpageLang === 'Hindi' && extLang !== 'Hindi') isMismatch = true;
      if (webpageLang === 'Marathi' && extLang !== 'Marathi') isMismatch = true;
      if (webpageLang === 'Devanagari' && extLang === 'English') isMismatch = true;

      if (isMismatch) {
        // Send popup prompt asking what to do
        chrome.runtime.sendMessage({
          type: 'TTS_PROMPT_LANGUAGE',
          detectedLang: webpageLang === 'Devanagari' ? 'Hindi/Marathi' : webpageLang,
          text: text
        }, () => {
          const err = chrome.runtime.lastError; // Clear warning if popup is closed
        });
        sendResponse({ status: 'prompt_needed' });
      } else {
        // Read directly in extension default language
        startPlayback(text, extLang);
        sendResponse({ status: 'speaking' });
      }
    });
  } catch (e) {
    sendResponse({ status: 'error', error: e.message });
  }
}

// Starts voice playback for text
async function startPlayback(text, lang) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.id) return;

  stopPlayback();
  
  let langCode = 'en-US';
  if (lang === 'Marathi') langCode = 'mr-IN';
  else if (lang === 'Hindi') langCode = 'hi-IN';

  createQueue(text, langCode, lang, tab.id);
  
  // Triggers offscreen creation if ElevenLabs key is present
  const data = await chrome.storage.local.get(['elevenlabs_api_key']);
  const elevenKey = data.elevenlabs_api_key || (typeof ENV !== 'undefined' ? ENV.ELEVENLABS_API_KEY : "");
  if (elevenKey && elevenKey.trim().length > 0) {
    await ensureOffscreenDocumentActive();
  }

  playCurrentQueueItem();
}

// Listen for keyboard command shortcuts from Chrome manifest
chrome.commands.onCommand.addListener(async (command) => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.id) return;

    const data = await chrome.storage.local.get(['preferred_language', 'state_contrast', 'state_ruler', 'state_focus']);
    const lang = data.preferred_language || 'English';
    let langCode = 'en-US';
    if (lang === 'Marathi') langCode = 'mr-IN';
    else if (lang === 'Hindi') langCode = 'hi-IN';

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
    console.log("Background keyboard command shortcut error handled:", err.message);
  }
});

// Key validation function using a lightweight call to the Gemini API
async function validateGeminiKey(key, sendResponse) {
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`;
    const requestBody = {
      contents: [{ role: "user", parts: [{ text: "ping" }] }]
    };
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody)
    });
    if (response.ok) {
      sendResponse({ success: true });
    } else {
      const errData = await response.json();
      const errMsg = errData.error?.message || `HTTP ${response.status}: ${response.statusText}`;
      sendResponse({ success: false, error: errMsg });
    }
  } catch (error) {
    sendResponse({ success: false, error: error.message });
  }
}

// AccessAI System Prompt Helper
function getAgentSystemInstruction(lang) {
  return `You are AccessAI, an AI Accessibility Agent helper browser extension.
Your only purpose is helping disabled users browse websites independently.
Always analyze the current webpage context before answering.

You MUST respond ONLY with a valid JSON object matching the following structure:
{
  "action": "ACTION_NAME",
  "reply": "Clear, short response spoken to the user in their preferred language."
}

Available actions are:
- "READ_PAGE" (read the current page text aloud)
- "STOP" (stop reading or speaking)
- "PAUSE" (pause reading)
- "RESUME" (resume reading)
- "SCROLL_DOWN" (scroll page down)
- "SCROLL_UP" (scroll page up)
- "GO_TO_TOP" (scroll to top)
- "TOGGLE_CONTRAST" (toggle high contrast colors)
- "TOGGLE_DYSLEXIA" (toggle dyslexia font)
- "TOGGLE_SPOTLIGHT" (toggle focus mode spotlight)
- "TOGGLE_LARGE_TEXT" (toggle text size)
- "TOGGLE_RULER" (toggle reading ruler)
- "TOGGLE_SPACING" (toggle line spacing)
- "TOGGLE_HIGHLIGHTS" (toggle cursor highlights)
- "DESCRIBE_IMAGE" (verbal description of page images)
- "FILL_FORM" (explain form guidance on page)
- "FIND_BUTTON" (locate a button on page, e.g. "find search box", "locate login button". Pass the button name or term inside data: {"term": "login"})
- "CLICK_ELEMENT" (click a link or button, e.g. "click continue". Pass target term in data: {"term": "continue"})
- "OPEN_LINK" (open a link. Pass link text/term in data: {"term": "link name"})
- "NONE" (no action, just a general conversation reply)

For example, if the user asks you to scroll down, reply with:
{
  "action": "SCROLL_DOWN",
  "reply": "Scrolling down the page."
}

If the user asks to locate the login button, reply with:
{
  "action": "FIND_BUTTON",
  "data": { "term": "login" },
  "reply": "Locating the login button for you."
}

Always keep the reply short, friendly, accessible, and spoken in the user's language: ${lang}.`;
}

function cleanJSONString(str) {
  let cleaned = str.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.substring(7);
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.substring(3);
  }
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.substring(0, cleaned.length - 3);
  }
  return cleaned.trim();
}

async function executeAgentAction(action, dataVal = {}) {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    // Voice playback control commands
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
      if (tab && tab.id) {
        safeSendMessage(tab.id, { action: 'GET_PAGE_TEXT' }, (response) => {
          if (response && response.success && response.result) {
            handleSpeakRequest(response.result, () => {});
          }
        });
      }
      return;
    }

    if (action === 'DESCRIBE_IMAGE') {
      if (tab && tab.id) {
        safeSendMessage(tab.id, { action: 'GET_IMAGES_DESC' }, (res) => {
          const details = (res && res.success) ? res.result : "No image descriptions found.";
          handleGeminiCall("Describe the images on this page based on details.", details, (apiRes) => {
            // The reply will be spoken by processVoiceCommand response handler
          });
        });
      }
      return;
    }

    if (action === 'FILL_FORM') {
      if (tab && tab.id) {
        safeSendMessage(tab.id, { action: 'GET_FORM_DESC' }, (response) => {
          if (response && response.success && response.result) {
            handleGeminiCall("Explain this form and guide me on how to fill it.", response.result, (apiRes) => {
              // Will be spoken by processVoiceCommand response handler
            });
          }
        });
      }
      return;
    }

    // Direct content script commands
    if (tab && tab.id) {
      // If it's a styling toggle, also update the storage so that Popup state is updated!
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

      safeSendMessage(tab.id, { action: action, data: dataVal }, (res) => {
        const err = chrome.runtime.lastError;
      });
    }
  } catch (err) {
    console.error("Error executing agent action:", err);
  }
}

// Command execution parsing router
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
    console.log("Response was not in structured JSON format, falling back to legacy command parsing:", e.message);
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

// Local on-device Gemini Nano API wrapper
async function callLocalLLM(prompt, context, lang) {
  const isSelfAi = (typeof self !== 'undefined' && self.ai && self.ai.languageModel);
  const isWindowAi = (typeof ai !== 'undefined' && ai.languageModel);
  const aiObj = isSelfAi ? self.ai : (isWindowAi ? ai : null);
  
  if (!aiObj) return null;

  try {
    const capabilities = await aiObj.languageModel.capabilities();
    if (capabilities.available === 'no') return null;

    const systemInstruction = getAgentSystemInstruction(lang);
    const session = await aiObj.languageModel.create({
      systemPrompt: systemInstruction
    });

    const fullPrompt = `CONTEXT OF THE WEBPAGE USER IS CURRENTLY VIEWING:\n\n${context}\n\nUSER QUESTION / COMMAND:\n\n${prompt}`;
    const reply = await session.prompt(fullPrompt);
    session.destroy();
    return reply;
  } catch (e) {
    console.log("Local Nano LLM error quietly handled:", e.message);
    return null;
  }
}

// Call Gemini API using project-level keys or local storage fallback
async function handleGeminiCall(prompt, context, sendResponse) {
  try {
    const data = await chrome.storage.local.get(['gemini_api_key', 'preferred_language']);
    const defaultKey = (typeof ENV !== 'undefined' ? ENV.GEMINI_API_KEY : "") || "";
    const apiKey = defaultKey || data.gemini_api_key || "";
    const lang = data.preferred_language || 'English';

    // 1. Try Chrome's Local Built-in Gemini Nano first if no custom key is provided
    if (!apiKey) {
      const localResponse = await callLocalLLM(prompt, context, lang);
      if (localResponse) {
        const cleanText = await parseAndExecuteAgentCommand(localResponse);
        sendResponse({ success: true, text: cleanText });
        return;
      }
    }

    if (!apiKey) {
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
        parts: [
          { text: systemInstruction }
        ]
      },
      generationConfig: {
        maxOutputTokens: 500,
        temperature: 0.4
      }
    };

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    const result = await response.json();
    const replyText = result.candidates?.[0]?.content?.parts?.[0]?.text || "I'm sorry, I couldn't generate a response.";
    const cleanText = await parseAndExecuteAgentCommand(replyText);
    sendResponse({ success: true, text: cleanText });

  } catch (error) {
    // 2. Try Chrome's Local Built-in Gemini Nano as fallback
    try {
      const data = await chrome.storage.local.get(['preferred_language']);
      const lang = data.preferred_language || 'English';
      const localResponse = await callLocalLLM(prompt, context, lang);
      if (localResponse) {
        const cleanText = await parseAndExecuteAgentCommand(localResponse);
        sendResponse({ success: true, text: cleanText });
        return;
      }
    } catch (e) {
      // Quietly ignore catch block fallback errors
    }

    // 3. Fallback response if both remote API and local built-in model are unavailable
    const lang = (await chrome.storage.local.get(['preferred_language'])).preferred_language || 'English';
    const fallbackMsg = getFallbackResponse(prompt, context, lang);
    const cleanText = await parseAndExecuteAgentCommand(fallbackMsg);
    sendResponse({ success: true, text: cleanText });
  }
}

// Generate intelligent local fallbacks if Gemini API Key is missing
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
    return `[COMMAND: TOGGLE_RULER] ${isMarathi ? "मी रीडिंग रूलर बदलत आहे." : (isHindi ? "मैं रीडिंग रूलर बदल रहा हूँ।" : "Toggling reading ruler.")}`;
  }
  if (query.includes('large text') || query.includes('बड़ा फॉन्ट') || query.includes('मोठी अक्षरे')) {
    return `[COMMAND: TOGGLE_LARGE_TEXT] ${isMarathi ? "मी अक्षरांचा आकार बदलत आहे." : (isHindi ? "मैं अक्षरों का आकार बदल रहा हूँ।" : "Toggling large text size.")}`;
  }

  if (query.includes('read') || query.includes('वाच') || query.includes('पढ़')) {
    if (isMarathi) return "मी पान वाचायला सुरुवात करत आहे.";
    if (isHindi) return "मैं पृष्ठ पढ़ना शुरू कर रहा हूँ।";
    return "I am starting to read this page for you.";
  }

  if (query.includes('summary') || query.includes('explain') || query.includes('about') || 
      query.includes('समजलं नाही') || query.includes('समजाव') || query.includes('क्या है') || query.includes('बताओ')) {
    
    const lines = context.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    const title = lines[0] || "this webpage";
    const bulletPoints = lines.slice(1, 6).map(line => `• ${line}`).join('\n');
    
    if (isMarathi) {
      return `हे पान "${title}" बद्दल आहे. मुख्य मुद्दे खालीलप्रमाणे आहेत:\n\n${bulletPoints}`;
    }
    if (isHindi) {
      return `यह पृष्ठ "${title}" के बारे में है। मुख्य बिंदु इस प्रकार हैं:\n\n${bulletPoints}`;
    }
    return `This page is about "${title}". Here are some key points:\n\n${bulletPoints}`;
  }
  
  if (isMarathi) {
    return "मला समजले. मी तुमच्यासाठी ही क्रिया करत आहे.";
  }
  if (isHindi) {
    return "मुझे समझ आ गया। मैं आपके लिए यह क्रिया कर रहा हूँ।";
  }
  return "I understand. I am performing this action for you.";
}
