// Background service worker for Inclusive Web Assistant

let ttsQueue = [];
let ttsIndex = 0;
let ttsPaused = false;
let currentLanguage = 'en-US';

// Broadcaster to send TTS status updates to the popup in real-time
function broadcastTTSStatus(status) {
  chrome.runtime.sendMessage({
    type: 'TTS_STATUS',
    status: status,
    index: ttsIndex,
    total: ttsQueue.length
  }).catch(() => {
    // Popup might be closed, ignore error
  });
}

// Listen for messages from popup or content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'SPEAK') {
    speakText(message.text, message.lang || 'en-US');
    sendResponse({ status: 'speaking' });
  } else if (message.type === 'STOP') {
    stopSpeaking();
    sendResponse({ status: 'stopped' });
  } else if (message.type === 'PAUSE') {
    pauseSpeaking();
    sendResponse({ status: 'paused' });
  } else if (message.type === 'RESUME') {
    resumeSpeaking();
    sendResponse({ status: 'resumed' });
  } else if (message.type === 'NEXT') {
    skipNext();
    sendResponse({ status: 'next' });
  } else if (message.type === 'PREV') {
    skipPrev();
    sendResponse({ status: 'prev' });
  } else if (message.type === 'GET_TTS_STATUS') {
    sendResponse({
      status: ttsPaused ? 'paused' : (ttsQueue.length > 0 && ttsIndex < ttsQueue.length ? 'speaking' : 'stopped'),
      index: ttsIndex,
      total: ttsQueue.length
    });
  } else if (message.type === 'VALIDATE_KEY') {
    validateGeminiKey(message.key, sendResponse);
    return true; // Keep message channel open for async response
  } else if (message.type === 'GEMINI_CALL') {
    handleGeminiCall(message.prompt, message.context, sendResponse);
    return true; // Keep message channel open for async response
  }
  return true;
});

// Listen for keyboard command shortcuts from Chrome manifest
chrome.commands.onCommand.addListener(async (command) => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.id) return;

  const data = await chrome.storage.local.get(['preferred_language', 'state_contrast', 'state_ruler', 'state_focus']);
  const lang = data.preferred_language || 'English';
  let langCode = 'en-US';
  if (lang === 'Marathi') langCode = 'mr-IN';
  else if (lang === 'Hindi') langCode = 'hi-IN';

  if (command === 'toggle-read-page') {
    // Check if currently speaking
    chrome.tts.isSpeaking(async (speaking) => {
      if (speaking || ttsQueue.length > 0) {
        stopSpeaking();
      } else {
        chrome.tabs.sendMessage(tab.id, { action: 'GET_PAGE_TEXT' }, (response) => {
          if (response && response.success && response.result) {
            speakText(response.result, langCode);
          }
        });
      }
    });
  } else if (command === 'toggle-contrast') {
    chrome.tabs.sendMessage(tab.id, { action: 'TOGGLE_CONTRAST' }, async (response) => {
      if (response && response.success) {
        await chrome.storage.local.set({ state_contrast: response.result });
      }
    });
  } else if (command === 'toggle-ruler') {
    chrome.tabs.sendMessage(tab.id, { action: 'TOGGLE_RULER' }, async (response) => {
      if (response && response.success) {
        await chrome.storage.local.set({ state_ruler: response.result });
      }
    });
  } else if (command === 'toggle-focus-spotlight') {
    chrome.tabs.sendMessage(tab.id, { action: 'TOGGLE_SPOTLIGHT' }, async (response) => {
      if (response && response.success) {
        await chrome.storage.local.set({ state_focus: response.result });
      }
    });
  }
});

// Split text into manageable sentences or phrases for TTS
function splitTextIntoSentences(text) {
  if (!text) return [];
  // Split by common sentence endings in English, Hindi, and Marathi (. ? ! | \n)
  const sentences = text.split(/([.?!।\n]+)/);
  const result = [];
  
  for (let i = 0; i < sentences.length; i += 2) {
    let sentence = sentences[i];
    let punctuation = sentences[i + 1] || '';
    let clean = (sentence + punctuation).trim();
    if (clean.length > 0) {
      result.push(clean);
    }
  }
  return result;
}

function speakText(text, lang) {
  chrome.tts.stop();
  ttsQueue = splitTextIntoSentences(text);
  ttsIndex = 0;
  ttsPaused = false;
  currentLanguage = lang;
  
  if (ttsQueue.length > 0) {
    speakCurrentQueueItem();
  } else {
    broadcastTTSStatus('stopped');
  }
}

function speakCurrentQueueItem() {
  if (ttsPaused) {
    broadcastTTSStatus('paused');
    return;
  }
  if (ttsIndex >= ttsQueue.length) {
    broadcastTTSStatus('stopped');
    return;
  }
  
  const textToSpeak = ttsQueue[ttsIndex];
  
  // Clean up any remaining tags or weird spacing
  const cleanText = textToSpeak.replace(/<[^>]*>/g, '').trim();
  if (!cleanText) {
    ttsIndex++;
    speakCurrentQueueItem();
    return;
  }

  // Determine language tag for TTS engine
  let ttsLang = currentLanguage;
  if (currentLanguage.startsWith('mr')) {
    ttsLang = 'mr-IN';
  } else if (currentLanguage.startsWith('hi')) {
    ttsLang = 'hi-IN';
  } else {
    ttsLang = 'en-US';
  }

  broadcastTTSStatus('speaking');

  chrome.tts.speak(cleanText, {
    lang: ttsLang,
    rate: 1.0,
    pitch: 1.0,
    volume: 1.0,
    onEvent: (event) => {
      if (event.type === 'end') {
        ttsIndex++;
        speakCurrentQueueItem();
      } else if (event.type === 'error' || event.type === 'interrupted') {
        console.error('TTS execution error or interruption:', event);
      }
    }
  });
}

function stopSpeaking() {
  chrome.tts.stop();
  ttsQueue = [];
  ttsIndex = 0;
  ttsPaused = false;
  broadcastTTSStatus('stopped');
}

function pauseSpeaking() {
  ttsPaused = true;
  chrome.tts.stop();
  broadcastTTSStatus('paused');
}

function resumeSpeaking() {
  if (ttsIndex < ttsQueue.length) {
    ttsPaused = false;
    speakCurrentQueueItem();
  } else {
    broadcastTTSStatus('stopped');
  }
}

function skipNext() {
  if (ttsQueue.length > 0 && ttsIndex < ttsQueue.length - 1) {
    ttsIndex++;
    chrome.tts.stop();
    speakCurrentQueueItem();
  } else {
    stopSpeaking();
  }
}

function skipPrev() {
  if (ttsQueue.length > 0 && ttsIndex > 0) {
    ttsIndex--;
    chrome.tts.stop();
    speakCurrentQueueItem();
  } else if (ttsQueue.length > 0) {
    // restart current sentence
    chrome.tts.stop();
    speakCurrentQueueItem();
  }
}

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

// Local on-device Gemini Nano API wrapper
async function callLocalLLM(prompt, context, lang) {
  const isSelfAi = (typeof self !== 'undefined' && self.ai && self.ai.languageModel);
  const isWindowAi = (typeof ai !== 'undefined' && ai.languageModel);
  const aiObj = isSelfAi ? self.ai : (isWindowAi ? ai : null);
  
  if (!aiObj) return null;

  try {
    const capabilities = await aiObj.languageModel.capabilities();
    if (capabilities.available === 'no') return null;

    const systemInstruction = `You are a warm, friendly, and compassionate AI Web Accessibility Companion. 
Your goal is to assist people with disabilities (low vision, ADHD, dyslexia, cognitive difficulties, senior citizens) read, navigate, and understand websites.
Always speak in a simple, supportive, and human-like manner. 
Use the user's preferred language: ${lang}. 
If the user asks questions or needs explanation, base your answers on the provided website content. 
Be concise, clear, and direct. Avoid technical jargon or layout-heavy responses.`;

    const session = await aiObj.languageModel.create({
      systemPrompt: systemInstruction
    });

    const fullPrompt = `CONTEXT OF THE WEBPAGE USER IS CURRENTLY VIEWING:\n\n${context}\n\nUSER QUESTION / COMMAND:\n\n${prompt}`;
    const reply = await session.prompt(fullPrompt);
    session.destroy();
    return reply;
  } catch (e) {
    console.error("Local built-in Prompt API execution error:", e);
    return null;
  }
}

// Call Gemini API using user's API Key stored in chrome.storage.local
async function handleGeminiCall(prompt, context, sendResponse) {
  try {
    const data = await chrome.storage.local.get(['gemini_api_key', 'preferred_language']);
    const defaultKey = "";
    const apiKey = data.gemini_api_key || defaultKey;
    const lang = data.preferred_language || 'English';

    // 1. Try Chrome's Local Built-in Gemini Nano first if no custom key is provided (or if the default key is present)
    if (!data.gemini_api_key || data.gemini_api_key === defaultKey) {
      const localResponse = await callLocalLLM(prompt, context, lang);
      if (localResponse) {
        sendResponse({ success: true, text: localResponse });
        return;
      }
    }

    if (!apiKey) {
      // Fallback response if API key is not configured and local LLM is unavailable
      const fallbackMsg = getFallbackResponse(prompt, context, lang);
      sendResponse({ success: true, text: fallbackMsg });
      return;
    }

    const systemInstruction = `You are a warm, friendly, and compassionate AI Web Accessibility Companion. 
Your goal is to assist people with disabilities (low vision, ADHD, dyslexia, cognitive difficulties, senior citizens) read, navigate, and understand websites.
Always speak in a simple, supportive, and human-like manner. 
Use the user's preferred language: ${lang}. 
If the user asks questions or needs explanation, base your answers on the provided website content. 
Be concise, clear, and direct. Avoid technical jargon or layout-heavy responses.`;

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
    sendResponse({ success: true, text: replyText });

  } catch (error) {
    console.error('Error calling Gemini API:', error);
    
    // 2. Try Chrome's Local Built-in Gemini Nano as a robust catch block fallback!
    try {
      const data = await chrome.storage.local.get(['preferred_language']);
      const lang = data.preferred_language || 'English';
      const localResponse = await callLocalLLM(prompt, context, lang);
      if (localResponse) {
        sendResponse({ success: true, text: localResponse });
        return;
      }
    } catch (e) {
      console.error("Catch block local LLM fallback failed:", e);
    }

    // 3. Fallback response if both remote API and local built-in model are unavailable
    const lang = (await chrome.storage.local.get(['preferred_language'])).preferred_language || 'English';
    const fallbackMsg = getFallbackResponse(prompt, context, lang);
    sendResponse({ success: true, text: fallbackMsg });
  }
}

// Generate intelligent local fallbacks if Gemini API Key is missing
function getFallbackResponse(prompt, context, lang) {
  const query = prompt.toLowerCase();
  
  // Basic translation response for language
  const isMarathi = lang === 'Marathi';
  const isHindi = lang === 'Hindi';
  
  if (query.includes('read') || query.includes('वाच') || query.includes('पढ़')) {
    if (isMarathi) return "मी पान वाचायला सुरुवात करत आहे.";
    if (isHindi) return "मैं पृष्ठ पढ़ना शुरू कर रहा हूँ।";
    return "I am starting to read this page for you.";
  }

  // Generate a basic summary from context headings/first paragraphs
  if (query.includes('summary') || query.includes('explain') || query.includes('about') || 
      query.includes('समजलं नाही') || query.includes('समजाव') || query.includes('क्या है') || query.includes('बताओ')) {
    
    // Extract title and some lines from context
    const lines = context.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    const title = lines[0] || "this webpage";
    const bulletPoints = lines.slice(1, 6).map(line => `• ${line}`).join('\n');
    
    if (isMarathi) {
      return `हे पान "${title}" बद्दल आहे. मुख्य मुद्दे खालीलप्रमाणे आहेत:\n\n${bulletPoints}\n\n(टीप: अधिक तपशीलवार उत्तरांसाठी, कृपया सेटिंग्जमध्ये तुमचा Gemini API Key जोडा!)`;
    }
    if (isHindi) {
      return `यह पृष्ठ "${title}" के बारे में है। मुख्य बिंदु इस प्रकार हैं:\n\n${bulletPoints}\n\n(नोट: अधिक विस्तृत उत्तरों के लिए, कृपया सेटिंग्स में अपना Gemini API Key जोड़ें!)`;
    }
    return `This page is about "${title}". Here are some key points:\n\n${bulletPoints}\n\n(Note: For detailed explanations, please add a Gemini API Key in the settings!)`;
  }
  
  if (isMarathi) {
    return "मला समजले. मी तुमच्यासाठी ही क्रिया करत आहे. (तपशीलवार चौकशीसाठी, कृपया Gemini API Key जोडा)";
  }
  if (isHindi) {
    return "मुझे समझ आ गया। मैं आपके लिए यह क्रिया कर रहा हूँ। (विस्तृत जानकारी के लिए, कृपया Gemini API Key जोड़ें)";
  }
  return "I understand. I am performing this action for you. (For advanced conversation, please add a Gemini API Key in settings)";
}
