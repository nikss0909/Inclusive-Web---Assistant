// Logic for Inclusive Web Assistant Popup

let recognition = null;
let isListening = false;
let userLanguage = 'English';
let userNeeds = [];
let voiceSpeechInstance = null;

// DOM Elements
const onboardingScreen = document.getElementById('onboarding-screen');
const mainScreen = document.getElementById('main-screen');

const saveOnboardingBtn = document.getElementById('save-onboarding-btn');
const resetOnboardingBtn = document.getElementById('reset-onboarding-btn');
const settingsToggleBtn = document.getElementById('settings-toggle-btn');
const settingsCloseBtn = document.getElementById('settings-close-btn');

const welcomeMsg = document.getElementById('welcome-msg');
const chatMessages = document.getElementById('chat-messages');
const initGreeting = document.getElementById('init-greeting');

const micBtn = document.getElementById('mic-btn');
const micCaption = document.getElementById('mic-caption');
const speechWave = document.getElementById('speech-wave');

// Search Bar Elements
const aiSearchInput = document.getElementById('ai-search-input');
const searchSendBtn = document.getElementById('search-send-btn');
const searchMicBtn = document.getElementById('search-mic-btn');

// Settings items
const settingsLang = document.getElementById('settings-lang');
const geminiKeyInput = document.getElementById('gemini-key-input');
const saveKeyBtn = document.getElementById('save-key-btn');
const keyStatusMsg = document.getElementById('key-status-msg');

// Badge elements (Kept for compatibility)
const badgeContrast = document.getElementById('badge-contrast');
const badgeRuler = document.getElementById('badge-ruler');
const badgeFocus = document.getElementById('badge-focus');
const badgeLargeText = document.getElementById('badge-large-text');
const badgeDyslexia = document.getElementById('badge-dyslexia');

// Theme Switcher & API Alert elements
const themeToggleBtn = document.getElementById('theme-toggle-btn');
const themeIcon = document.getElementById('theme-icon');
const apiKeyWarning = document.getElementById('api-key-warning');
const warningLinkBtn = document.getElementById('warning-link-btn');

// Audio player elements
const audioPlayerContainer = document.getElementById('audio-player-container');
const audioStatusLabel = document.getElementById('audio-status-label');
const audioProgressLabel = document.getElementById('audio-progress-label');
const audioPrevBtn = document.getElementById('audio-prev-btn');
const audioPlayBtn = document.getElementById('audio-play-btn');
const audioStopBtn = document.getElementById('audio-stop-btn');
const audioNextBtn = document.getElementById('audio-next-btn');
const playPauseIcon = document.getElementById('play-pause-icon');

let ttsPlayerState = 'stopped'; // 'speaking', 'paused', 'stopped'

// Multilingual greeting mappings
const GREETINGS = {
  English: {
    welcome: "Welcome Back",
    greeting: "Hello, I am your web companion. How can I help you use this page?",
    listening: "Listening...",
    tapToTalk: "Tap to Talk",
    saved: "Preferences saved!",
    apiSaved: "Gemini Key Saved!",
    apiError: "Error saving key",
    speaking: "Reading page out loud...",
    explaining: "Analyzing page content...",
    guided: "Scanning forms on page...",
    noTab: "Cannot access this webpage."
  },
  Marathi: {
    welcome: "नमस्कार",
    greeting: "नमस्कार, मी तुमचा सहाय्यक आहे. मी तुम्हाला या पानावर कशी मदत करू?",
    listening: "ऐकत आहे...",
    tapToTalk: "बोलण्यासाठी स्पर्श करा",
    saved: "पसंती जतन केली!",
    apiSaved: "Gemini की जतन केली!",
    apiError: "की जतन करताना त्रुटी",
    speaking: "पान मोठ्याने वाचत आहे...",
    explaining: "पानावरील माहिती समजावून सांगत आहे...",
    guided: "फॉर्म शोधत आहे...",
    noTab: "या वेब पानावर प्रवेश करता येत नाही."
  },
  Hindi: {
    welcome: "नमस्ते",
    greeting: "नमस्ते, मैं आपका सहायक हूँ। मैं इस पृष्ठ पर आपकी क्या सहायता करूँ?",
    listening: "सुन रहा हूँ...",
    tapToTalk: "बोलने के लिए स्पर्श करें",
    saved: "प्राथमिकताएं सहेज ली गईं!",
    apiSaved: "Gemini की सहेजी गई!",
    apiError: "की सहेजने में त्रुटि",
    speaking: "पृष्ठ जोर से पढ़ रहा हूँ...",
    explaining: "पृष्ठ की सामग्री समझा रहा हूँ...",
    guided: "फॉर्म की जांच कर रहा हूँ...",
    noTab: "इस वेब पृष्ठ तक पहुँच नहीं है।"
  }
};

// Initialize Extension Popup
document.addEventListener('DOMContentLoaded', async () => {
  const data = await chrome.storage.local.get([
    'onboarding_completed',
    'preferred_language',
    'accessibility_needs',
    'gemini_api_key',
    'state_contrast',
    'state_ruler',
    'state_focus',
    'state_large_text',
    'state_dyslexia',
    'state_highlight',
    'theme_pref'
  ]);

  const defaultKey = "";
  let apiKey = data.gemini_api_key;
  if (apiKey === undefined || apiKey === null) {
    apiKey = defaultKey;
    await chrome.storage.local.set({ gemini_api_key: defaultKey });
  }

  // Apply Theme Preference
  initTheme(data.theme_pref);

  // Apply visual warning banner for Gemini key
  updateWarningBanner(apiKey);

  if (data.onboarding_completed) {
    userLanguage = data.preferred_language || 'English';
    userNeeds = data.accessibility_needs || [];
    showScreen('main');
    setupMainExperience(data);
  } else {
    showScreen('onboarding');
  }

  setupEventListeners();
  initSpeechRecognition();

  // Sync TTS Status from background initially
  chrome.runtime.sendMessage({ type: 'GET_TTS_STATUS' }, (response) => {
    if (response) {
      updateTTSPlayerUI(response.status, response.index, response.total);
    }
  });

  // Listen for real-time status broadcasts
  chrome.runtime.onMessage.addListener((message) => {
    if (message.type === 'TTS_STATUS') {
      updateTTSPlayerUI(message.status, message.index, message.total);
    }
  });
});

// Switch Tab Navigation View
function switchTab(tabName) {
  // Hide all tab pages
  document.querySelectorAll('.tab-page').forEach(page => {
    page.classList.remove('active');
  });
  
  // Show target tab page
  const targetPage = document.getElementById(`tab-${tabName}`);
  if (targetPage) {
    targetPage.classList.add('active');
  }

  // Deactivate all nav items
  document.querySelectorAll('.bottom-nav .nav-item').forEach(item => {
    item.classList.remove('active');
  });

  // Activate target nav item
  const targetNavItem = document.querySelector(`.bottom-nav .nav-item[data-tab="${tabName}"]`);
  if (targetNavItem) {
    targetNavItem.classList.add('active');
  }

  // Reset empty/chat status check when visiting AI tab
  if (tabName === 'ai') {
    checkChatEmptyState();
  }
}

function showScreen(screenName) {
  onboardingScreen.classList.remove('active');
  mainScreen.classList.remove('active');

  if (screenName === 'onboarding') {
    onboardingScreen.classList.add('active');
  } else if (screenName === 'main') {
    mainScreen.classList.add('active');
    switchTab('home');
  } else if (screenName === 'settings') {
    mainScreen.classList.add('active');
    switchTab('settings');
    loadSettingsData();
  }
}

// Initial theme configuration
function initTheme(themePref) {
  let isDark = true; // Default is Dark Theme
  if (themePref === 'light') {
    isDark = false;
  } else if (themePref === 'dark') {
    isDark = true;
  } else {
    // Check system preference, default to dark
    isDark = !window.matchMedia('(prefers-color-scheme: light)').matches;
  }

  document.body.classList.toggle('light-theme-override', !isDark);
  updateThemeIcon(isDark);
}

// Toggle Sun and Moon icons based on theme
function updateThemeIcon(isDark) {
  if (isDark) {
    // Sun icon path
    themeIcon.innerHTML = `<circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>`;
    themeToggleBtn.setAttribute('aria-label', 'Switch to light theme');
  } else {
    // Moon icon path
    themeIcon.innerHTML = `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>`;
    themeToggleBtn.setAttribute('aria-label', 'Switch to dark theme');
  }
}

// Check if Gemini key exists and update warning notice
function updateWarningBanner(key) {
  if (key && key.trim().length > 0) {
    apiKeyWarning.style.display = 'none';
  } else {
    apiKeyWarning.style.display = 'flex';
  }
}

// Update the Audio Controls Panel UI
function updateTTSPlayerUI(status, index, total) {
  ttsPlayerState = status;
  if (status === 'stopped') {
    audioPlayerContainer.style.display = 'none';
  } else {
    audioPlayerContainer.style.display = 'flex';
    audioStatusLabel.innerText = status === 'speaking' ? "Reading page..." : "Reading paused";
    audioProgressLabel.innerText = `Sentence ${index + 1} of ${total}`;

    // Update play/pause icon
    if (status === 'speaking') {
      playPauseIcon.innerHTML = `<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>`;
    } else {
      playPauseIcon.innerHTML = `<path d="M8 5v14l11-7z"/>`;
    }
  }
}

// Load configurations into Settings inputs
async function loadSettingsData() {
  const data = await chrome.storage.local.get(['preferred_language', 'accessibility_needs', 'gemini_api_key']);
  settingsLang.value = data.preferred_language || 'English';
  
  // Set checkboxes in settings
  const needs = data.accessibility_needs || [];
  document.getElementById('set-need-vision').checked = needs.includes('Vision');
  document.getElementById('set-need-reading').checked = needs.includes('Reading');
  document.getElementById('set-need-focus').checked = needs.includes('Focus');
  document.getElementById('set-need-motor').checked = needs.includes('Motor');
  document.getElementById('set-need-audio').checked = needs.includes('Audio');
  document.getElementById('set-need-senior').checked = needs.includes('Senior');

  geminiKeyInput.value = data.gemini_api_key || '';
  keyStatusMsg.innerText = '';
}

// Setup Event Handlers
function setupEventListeners() {
  // Theme toggle button
  themeToggleBtn.addEventListener('click', async () => {
    const isCurrentlyLight = document.body.classList.toggle('light-theme-override');
    await chrome.storage.local.set({ theme_pref: isCurrentlyLight ? 'light' : 'dark' });
    updateThemeIcon(!isCurrentlyLight);
  });

  // Warning banner link button
  warningLinkBtn.addEventListener('click', () => {
    switchTab('settings');
    loadSettingsData();
  });

  // Bottom Navigation tab switching
  document.querySelectorAll('.bottom-nav .nav-item').forEach(item => {
    item.addEventListener('click', () => {
      const tabName = item.getAttribute('data-tab');
      switchTab(tabName);
    });
  });

  // TTS Controls events
  audioPrevBtn.addEventListener('click', () => {
    chrome.runtime.sendMessage({ type: 'PREV' });
  });

  audioNextBtn.addEventListener('click', () => {
    chrome.runtime.sendMessage({ type: 'NEXT' });
  });

  audioStopBtn.addEventListener('click', () => {
    chrome.runtime.sendMessage({ type: 'STOP' });
  });

  audioPlayBtn.addEventListener('click', () => {
    if (ttsPlayerState === 'speaking') {
      chrome.runtime.sendMessage({ type: 'PAUSE' });
    } else if (ttsPlayerState === 'paused') {
      chrome.runtime.sendMessage({ type: 'RESUME' });
    } else {
      handleIntent('READ_PAGE');
    }
  });

  // Onboarding Screen
  saveOnboardingBtn.addEventListener('click', async () => {
    const langSelect = document.querySelector('input[name="lang-pref"]:checked').value;
    const needsChecked = Array.from(document.querySelectorAll('input[name="need-pref"]:checked')).map(cb => cb.value);

    userLanguage = langSelect;
    userNeeds = needsChecked;

    // Save states
    await chrome.storage.local.set({
      onboarding_completed: true,
      preferred_language: langSelect,
      accessibility_needs: needsChecked,
      state_contrast: false,
      state_ruler: false,
      state_focus: false,
      state_large_text: false,
      state_dyslexia: false,
      state_highlight: false
    });

    speakResponse(GREETINGS[userLanguage].greeting);

    showScreen('main');
    setupMainExperience({ preferred_language: langSelect, accessibility_needs: needsChecked });
  });

  // Save Settings Changes with validation check
  saveKeyBtn.addEventListener('click', async () => {
    const newKey = geminiKeyInput.value.trim();
    const newLang = settingsLang.value;
    const newNeeds = [];
    if (document.getElementById('set-need-vision').checked) newNeeds.push('Vision');
    if (document.getElementById('set-need-reading').checked) newNeeds.push('Reading');
    if (document.getElementById('set-need-focus').checked) newNeeds.push('Focus');
    if (document.getElementById('set-need-motor').checked) newNeeds.push('Motor');
    if (document.getElementById('set-need-audio').checked) newNeeds.push('Audio');
    if (document.getElementById('set-need-senior').checked) newNeeds.push('Senior');

    userLanguage = newLang;
    userNeeds = newNeeds;

    keyStatusMsg.className = "key-status-msg";
    keyStatusMsg.style.color = "var(--color-primary)";
    keyStatusMsg.innerText = userLanguage === 'Marathi' ? "की तपासत आहे..." : (userLanguage === 'Hindi' ? "की की जांच की जा रही है..." : "Validating key...");
    saveKeyBtn.disabled = true;

    // Validate the key if provided
    if (newKey.length > 0) {
      chrome.runtime.sendMessage({ type: 'VALIDATE_KEY', key: newKey }, async (response) => {
        saveKeyBtn.disabled = false;
        if (response && response.success) {
          await chrome.storage.local.set({
            preferred_language: newLang,
            accessibility_needs: newNeeds,
            gemini_api_key: newKey
          });
          
          keyStatusMsg.className = "key-status-msg success";
          keyStatusMsg.innerText = GREETINGS[userLanguage].apiSaved;
          updateWarningBanner(newKey);

          setupMainExperience({ preferred_language: newLang, accessibility_needs: newNeeds });
          setTimeout(() => {
            switchTab('home');
          }, 1000);
        } else {
          keyStatusMsg.className = "key-status-msg error";
          keyStatusMsg.innerText = userLanguage === 'Marathi' ? "अवैध की! कृपया तपासा." : (userLanguage === 'Hindi' ? "अमान्य की! कृपया जांचें।" : "Invalid API Key! Please verify and try again.");
        }
      });
    } else {
      // Clear key
      saveKeyBtn.disabled = false;
      await chrome.storage.local.set({
        preferred_language: newLang,
        accessibility_needs: newNeeds,
        gemini_api_key: ''
      });
      keyStatusMsg.className = "key-status-msg success";
      keyStatusMsg.innerText = GREETINGS[userLanguage].saved;
      updateWarningBanner('');

      setupMainExperience({ preferred_language: newLang, accessibility_needs: newNeeds });
      setTimeout(() => {
        switchTab('home');
      }, 1000);
    }
  });

  // Reset extension preferences
  resetOnboardingBtn.addEventListener('click', async () => {
    chrome.runtime.sendMessage({ type: 'STOP' });
    await chrome.storage.local.clear();
    showScreen('onboarding');
  });

  // Microphone card toggle
  micBtn.addEventListener('click', toggleListening);

  // Suggested Quick Cards Click Handlers
  document.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const action = chip.getAttribute('data-action');
      const textSpan = chip.querySelector('.chip-text') || chip.querySelector('.card-title');
      const actionLabel = textSpan ? textSpan.innerText : action;
      
      addMessage('user', actionLabel);
      switchTab('ai');
      
      if (action === 'SUMMARIZE') {
        handleDeepExplanation(userLanguage === 'Marathi' ? "या लेखाचा सारांश मराठीत समजावून सांग" : (userLanguage === 'Hindi' ? "इस लेख का सारांश हिंदी में समझाओ" : "Summarize this page in a concise bulleted list of 3-5 key points"));
      } else if (action === 'TRANSLATE') {
        handleDeepExplanation(userLanguage === 'Marathi' ? "या पानाचे मराठीत भाषांतर करा" : (userLanguage === 'Hindi' ? "इस पृष्ठ का हिंदी में अनुवाद करें" : "Translate this page into my preferred language"));
      } else {
        handleIntent(action);
      }
    });
  });

  // Search Bar Trigger
  if (searchSendBtn) {
    searchSendBtn.addEventListener('click', () => {
      triggerSearch();
    });
  }

  if (aiSearchInput) {
    aiSearchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        triggerSearch();
      }
    });
  }

  if (searchMicBtn) {
    searchMicBtn.addEventListener('click', () => {
      toggleListening();
    });
  }

  // Accessibility Tools Click Toggles
  document.getElementById('card-contrast').addEventListener('click', () => handleIntent('CONTRAST'));
  document.getElementById('card-ruler').addEventListener('click', () => handleIntent('RULER'));
  document.getElementById('card-focus').addEventListener('click', () => handleIntent('FOCUS'));
  document.getElementById('card-large-text').addEventListener('click', () => handleIntent('LARGE_TEXT'));
  document.getElementById('card-dyslexia').addEventListener('click', () => handleIntent('DYSLEXIA'));
  document.getElementById('card-highlight').addEventListener('click', () => handleIntent('HIGHLIGHTS'));

  // Accessibility Profiles Click
  document.querySelectorAll('.profile-card').forEach(card => {
    card.addEventListener('click', () => {
      const profile = card.getAttribute('data-profile');
      
      // Update active styling
      document.querySelectorAll('.profile-card').forEach(p => p.classList.remove('active'));
      card.classList.add('active');
      
      applyProfile(profile);
    });
  });
}

function triggerSearch() {
  const query = aiSearchInput.value.trim();
  if (query.length > 0) {
    addMessage('user', query);
    aiSearchInput.value = '';
    switchTab('ai');
    handleVoiceCommand(query);
  }
}

// Apply Accessibility Profiles
async function applyProfile(profileName) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.id) {
    addMessage('assistant', GREETINGS[userLanguage].noTab);
    return;
  }

  let states = {
    contrast: false,
    ruler: false,
    focus: false,
    largeText: false,
    dyslexia: false,
    highlight: false
  };

  switch(profileName) {
    case 'vision':
      states.contrast = true;
      states.largeText = true;
      break;
    case 'reading':
      states.ruler = true;
      states.dyslexia = true;
      break;
    case 'adhd':
      states.focus = true;
      states.ruler = true;
      break;
    case 'senior':
      states.largeText = true;
      states.highlight = true;
      states.contrast = true;
      break;
    case 'motor':
      states.highlight = true;
      break;
    case 'audio':
      // Audio profile reads the page aloud
      switchTab('ai');
      handleIntent('READ_PAGE');
      return;
  }

  // Update storage
  await chrome.storage.local.set({
    state_contrast: states.contrast,
    state_ruler: states.ruler,
    state_focus: states.focus,
    state_large_text: states.largeText,
    state_dyslexia: states.dyslexia,
    state_highlight: states.highlight
  });

  // Send messages to active tab context script
  chrome.tabs.sendMessage(tab.id, { action: 'TOGGLE_CONTRAST', data: { state: states.contrast } });
  chrome.tabs.sendMessage(tab.id, { action: 'TOGGLE_RULER', data: { state: states.ruler } });
  chrome.tabs.sendMessage(tab.id, { action: 'TOGGLE_SPOTLIGHT', data: { state: states.focus } });
  chrome.tabs.sendMessage(tab.id, { action: 'TOGGLE_LARGE_TEXT', data: { state: states.largeText } });
  chrome.tabs.sendMessage(tab.id, { action: 'TOGGLE_DYSLEXIA', data: { state: states.dyslexia } });
  chrome.tabs.sendMessage(tab.id, { action: 'TOGGLE_HIGHLIGHTS', data: { state: states.highlight } });

  // Update UI toggles
  updateBadges({
    state_contrast: states.contrast,
    state_ruler: states.ruler,
    state_focus: states.focus,
    state_large_text: states.largeText,
    state_dyslexia: states.dyslexia,
    state_highlight: states.highlight
  });

  // Speak status feedback message
  const profileMsg = {
    English: `Vision Support Profile activated.`,
    Marathi: `दृष्टी सहाय्य प्रोफाईल सुरू केली.`,
    Hindi: `दृष्टि सहायता प्रोफ़ाइल सक्रिय की गई।`
  };

  const profileLabels = {
    vision: { English: "Vision Support Profile activated.", Marathi: "दृष्टी सहाय्य प्रोफाईल सुरू केली.", Hindi: "दृष्टि सहायता प्रोफ़ाइल सक्रिय की गई।" },
    reading: { English: "Reading Support Profile activated.", Marathi: "वाचन सहाय्य प्रोफाईल सुरू केली.", Hindi: "पठन सहायता प्रोफ़ाइल सक्रिय की गई।" },
    adhd: { English: "ADHD Mode activated.", Marathi: "एडीएचडी मोड सुरू केला.", Hindi: "एडीएचडी मोड सक्रिय किया गया।" },
    senior: { English: "Senior Mode activated.", Marathi: "सीनियर मोड सुरू केला.", Hindi: "सीनियर मोड सक्रिय किया गया।" },
    motor: { English: "Motor Support Profile activated.", Marathi: "मोटर सहाय्य प्रोफाईल सुरू केली.", Hindi: "मोटर सहायता प्रोफ़ाइल सक्रिय की गई।" }
  };

  const textToSpeak = profileLabels[profileName]?.[userLanguage] || profileLabels[profileName]?.['English'];
  addMessage('assistant', textToSpeak);
  speakResponse(textToSpeak);
}

// Setup Main Experience view values
function setupMainExperience(data) {
  const lang = data.preferred_language || 'English';
  welcomeMsg.innerText = GREETINGS[lang].welcome;
  initGreeting.innerText = GREETINGS[lang].greeting;
  micCaption.innerText = GREETINGS[lang].tapToTalk;

  // Set initial labels on chips based on language
  document.querySelectorAll('.chip-text').forEach(span => {
    const key = `data-${lang.substring(0, 2).toLowerCase()}`;
    const localizedText = span.getAttribute(key);
    if (localizedText) {
      span.innerText = localizedText;
    }
  });

  // Configure quick actions suggestion chips
  updateBadges(data);
}

// Update Active Badges and Toggle Card visual indicators
function updateBadges(data) {
  const toolCards = {
    contrast: { card: document.getElementById('card-contrast'), active: !!data.state_contrast },
    ruler: { card: document.getElementById('card-ruler'), active: !!data.state_ruler },
    focus: { card: document.getElementById('card-focus'), active: !!data.state_focus },
    largeText: { card: document.getElementById('card-large-text'), active: !!data.state_large_text },
    dyslexia: { card: document.getElementById('card-dyslexia'), active: !!data.state_dyslexia },
    highlight: { card: document.getElementById('card-highlight'), active: !!data.state_highlight }
  };

  for (const key in toolCards) {
    const cardObj = toolCards[key];
    if (cardObj.card) {
      cardObj.card.classList.toggle('active', cardObj.active);
      const indicator = cardObj.card.querySelector('.toggle-indicator');
      if (indicator) {
        indicator.innerText = cardObj.active ? 'ON' : 'OFF';
      }
    }
  }

  // Backup compatibility for old text badges
  if (badgeContrast) {
    badgeContrast.classList.toggle('active', !!data.state_contrast);
    badgeContrast.innerText = `Contrast: ${data.state_contrast ? 'ON' : 'OFF'}`;
  }
  if (badgeRuler) {
    badgeRuler.classList.toggle('active', !!data.state_ruler);
    badgeRuler.innerText = `Ruler: ${data.state_ruler ? 'ON' : 'OFF'}`;
  }
  if (badgeFocus) {
    badgeFocus.classList.toggle('active', !!data.state_focus);
    badgeFocus.innerText = `Focus Spotlight: ${data.state_focus ? 'ON' : 'OFF'}`;
  }
  if (badgeLargeText) {
    badgeLargeText.classList.toggle('active', !!data.state_large_text);
    badgeLargeText.innerText = `Large Font: ${data.state_large_text ? 'ON' : 'OFF'}`;
  }
  if (badgeDyslexia) {
    badgeDyslexia.classList.toggle('active', !!data.state_dyslexia);
    badgeDyslexia.innerText = `Dyslexia: ${data.state_dyslexia ? 'ON' : 'OFF'}`;
  }

  // Apply visual overrides to the popup itself to think like a disabled user
  document.body.classList.toggle('iwa-high-contrast-mode', !!data.state_contrast);
  document.body.classList.toggle('iwa-large-text-mode', !!data.state_large_text);
  document.body.classList.toggle('iwa-dyslexia-mode', !!data.state_dyslexia);
}

// Check and update chat empty state illustration
function checkChatEmptyState() {
  const emptyState = document.getElementById('chat-empty-state');
  const greetingBubble = document.getElementById('chat-greeting-bubble');
  if (!emptyState) return;

  const bubbles = chatMessages.querySelectorAll('.chat-bubble');
  if (bubbles.length > 0) {
    emptyState.style.display = 'none';
    if (greetingBubble) greetingBubble.style.display = 'none';
  } else {
    emptyState.style.display = 'flex';
    if (greetingBubble) greetingBubble.style.display = 'block';
  }
}

// Add message bubble to dialog box
function addMessage(sender, text) {
  // Remove loading shimmer bubble if present
  const loadingBubble = document.getElementById('chat-loading-bubble');
  if (loadingBubble) {
    loadingBubble.remove();
  }

  const bubble = document.createElement('div');
  bubble.className = `chat-bubble ${sender}`;
  bubble.innerText = text;
  chatMessages.appendChild(bubble);
  
  // Smooth scroll to bottom
  chatMessages.scrollTop = chatMessages.scrollHeight;

  checkChatEmptyState();
}

// Render shimmering typing indicator in AI panel
function showChatLoading() {
  const existing = document.getElementById('chat-loading-bubble');
  if (existing) existing.remove();

  const bubble = document.createElement('div');
  bubble.className = "chat-bubble assistant loading";
  bubble.id = "chat-loading-bubble";
  bubble.innerHTML = `<div class="dot-flashing"></div>`;
  chatMessages.appendChild(bubble);

  chatMessages.scrollTop = chatMessages.scrollHeight;
  checkChatEmptyState();
}

// Web Speech API - Voice recognition setup
function initSpeechRecognition() {
  if (!('webkitSpeechRecognition' in window)) {
    console.warn("Web Speech API not supported in this browser. Fallback to buttons only.");
    micBtn.style.display = 'none';
    if (searchMicBtn) searchMicBtn.style.display = 'none';
    micCaption.innerText = "Speech not supported";
    return;
  }

  recognition = new webkitSpeechRecognition();
  recognition.continuous = false; // Stop listening when user stops talking
  recognition.interimResults = false;

  recognition.onstart = () => {
    isListening = true;
    micBtn.classList.add('listening');
    if (searchMicBtn) searchMicBtn.classList.add('listening');
    speechWave.classList.add('active');
    micCaption.innerText = GREETINGS[userLanguage].listening;
  };

  recognition.onerror = (event) => {
    console.error('Speech Recognition Error:', event.error);
    stopListening();
  };

  recognition.onend = () => {
    stopListening();
  };

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    if (transcript && transcript.trim().length > 0) {
      addMessage('user', transcript);
      switchTab('ai');
      handleVoiceCommand(transcript);
    }
  };
}

function toggleListening() {
  if (!recognition) return;

  if (isListening) {
    recognition.stop();
  } else {
    // Match Speech Recognition language parameter
    if (userLanguage === 'Marathi') {
      recognition.lang = 'mr-IN';
    } else if (userLanguage === 'Hindi') {
      recognition.lang = 'hi-IN';
    } else {
      recognition.lang = 'en-US';
    }
    
    // Stop any reading before listening
    chrome.runtime.sendMessage({ type: 'STOP' });
    
    try {
      recognition.start();
    } catch (e) {
      console.error("Speech Recognition failed to start:", e);
    }
  }
}

function stopListening() {
  isListening = false;
  micBtn.classList.remove('listening');
  if (searchMicBtn) searchMicBtn.classList.remove('listening');
  speechWave.classList.remove('active');
  micCaption.innerText = GREETINGS[userLanguage].tapToTalk;
}

// Speech TTS Wrapper
function speakResponse(text) {
  let langCode = 'en-US';
  if (userLanguage === 'Marathi') langCode = 'mr-IN';
  else if (userLanguage === 'Hindi') langCode = 'hi-IN';

  chrome.runtime.sendMessage({ type: 'SPEAK', text: text, lang: langCode });
}

// Voice commands processing router (Natural Language Processing)
function handleVoiceCommand(spokenText) {
  const query = spokenText.toLowerCase().trim();

  // 1. Reading actions
  if (
    query.includes('read page') || query.includes('read text') || query.includes('read this page') || query.includes('read article') ||
    query.includes('वाचून दाखव') || query.includes('वाच') || query.includes('वाचा') || 
    query.includes('पढ़कर सुनाओ') || query.includes('पढ़ो') || query.includes('पढ़ना')
  ) {
    handleIntent('READ_PAGE');
  }
  // 2. Stop/Pause
  else if (
    query.includes('stop') || query.includes('pause') || query.includes('quiet') || query.includes('shut up') ||
    query.includes('थांब') || query.includes('थांबव') || 
    query.includes('रुको') || query.includes('बंद करो')
  ) {
    handleIntent('STOP_READING');
  }
  // 3. Scroll Down
  else if (
    query.includes('scroll down') || query.includes('go down') || query.includes('down') ||
    query.includes('खाली घे') || query.includes('खाली स्क्रोल') || query.includes('खाली') ||
    query.includes('नीचे करो') || query.includes('नीचे जाओ') || query.includes('नीचे')
  ) {
    handleIntent('SCROLL_DOWN');
  }
  // 4. Scroll Up
  else if (
    query.includes('scroll up') || query.includes('go up') || query.includes('up') ||
    query.includes('वर घे') || query.includes('वर स्क्रोल') || query.includes('वर') ||
    query.includes('ऊपर करो') || query.includes('ऊपर जाओ') || query.includes('ऊपर')
  ) {
    handleIntent('SCROLL_UP');
  }
  // 5. Reading Ruler
  else if (
    query.includes('ruler') || query.includes('reading ruler') ||
    query.includes('मोजपट्टी') || query.includes('पट्ट्या') || 
    query.includes('रूलर')
  ) {
    handleIntent('RULER');
  }
  // 6. ADHD Focus Spotlight
  else if (
    query.includes('focus mode') || query.includes('focus') || query.includes('spotlight') ||
    query.includes('लक्ष केंद्रित') || query.includes('फोकस') ||
    query.includes('ध्यान केंद्रित')
  ) {
    handleIntent('FOCUS');
  }
  // 7. High Contrast Colors
  else if (
    query.includes('contrast') || query.includes('high contrast') || query.includes('color') ||
    query.includes('काँट्रॅस्ट') || query.includes('रंग बदला') ||
    query.includes('कंट्रास्ट') || query.includes('रंग बदलो')
  ) {
    handleIntent('CONTRAST');
  }
  // 8. Text resizing / Font
  else if (
    query.includes('large text') || query.includes('make text bigger') || query.includes('bigger font') || query.includes('large font') ||
    query.includes('अक्षरे मोठी') || query.includes('मोठी अक्षरे') || 
    query.includes('अक्षर बड़े') || query.includes('फॉन्ट बड़ा')
  ) {
    handleIntent('LARGE_TEXT');
  }
  // 9. Dyslexia Mode styling
  else if (
    query.includes('dyslexia') || query.includes('dyslexic font') ||
    query.includes('डिस्लेक्सिया')
  ) {
    handleIntent('DYSLEXIA');
  }
  // 10. Form Guidance
  else if (
    query.includes('form') || query.includes('fill this form') || query.includes('form guide') ||
    query.includes('फॉर्म') || query.includes('फॉर्म कसा भरायचा') ||
    query.includes('यह फॉर्म कैसे')
  ) {
    handleIntent('FORM_HELP');
  }
  // 11. Custom summary command triggers
  else if (
    query.includes('summary') || query.includes('summarize') || 
    query.includes('सारांश') || query.includes('संक्षेप')
  ) {
    handleDeepExplanation(userLanguage === 'Marathi' ? "या लेखाचा सारांश मराठीत समजावून सांग" : (userLanguage === 'Hindi' ? "इस लेख का सारांश हिंदी में समझाओ" : "Summarize this page in a concise bulleted list of key points"));
  }
  // 12. Deep AI Summaries / Explanation fallback (Gemini Call)
  else {
    handleDeepExplanation(spokenText);
  }
}

// Executes routed Intent actions
async function handleIntent(intent) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.id) {
    addMessage('assistant', GREETINGS[userLanguage].noTab);
    speakResponse(GREETINGS[userLanguage].noTab);
    return;
  }

  // Handle TTS specific controls directly in background worker
  if (intent === 'STOP_READING') {
    chrome.runtime.sendMessage({ type: 'STOP' });
    const stopResponse = userLanguage === 'Marathi' ? 'वाचणे थांबवले.' : (userLanguage === 'Hindi' ? 'पढ़ना बंद कर दिया।' : 'Reading stopped.');
    addMessage('assistant', stopResponse);
    return;
  }

  switch(intent) {
    // 1. Reading
    case 'READ_PAGE':
      addMessage('assistant', GREETINGS[userLanguage].speaking);
      speakResponse(GREETINGS[userLanguage].speaking);
      
      chrome.tabs.sendMessage(tab.id, { action: 'GET_PAGE_TEXT' }, (response) => {
        if (response && response.success && response.result) {
          speakResponse(response.result);
        } else {
          const failMsg = userLanguage === 'Marathi' ? "क्षमस्व, मी या पानाचे मजकूर वाचू शकत नाही." : (userLanguage === 'Hindi' ? "क्षमा करें, मैं इस पृष्ठ का पाठ नहीं पढ़ सकता।" : "Sorry, I couldn't extract text from this page.");
          addMessage('assistant', failMsg);
          speakResponse(failMsg);
        }
      });
      break;

    // 2. Scrolling
    case 'SCROLL_DOWN':
      chrome.tabs.sendMessage(tab.id, { action: 'SCROLL_DOWN' });
      break;
    case 'SCROLL_UP':
      chrome.tabs.sendMessage(tab.id, { action: 'SCROLL_UP' });
      break;

    // 3. Toggles
    case 'RULER':
      chrome.tabs.sendMessage(tab.id, { action: 'TOGGLE_RULER' }, async (response) => {
        if (response && response.success) {
          await chrome.storage.local.set({ state_ruler: response.result });
          updateBadgeStates();
          speakResponse(response.result ? 
            (userLanguage === 'Marathi' ? "वाचन मोजपट्टी सुरू केली." : (userLanguage === 'Hindi' ? "रीडिंग रूलर शुरू किया।" : "Reading ruler enabled.")) : 
            (userLanguage === 'Marathi' ? "वाचन मोजपट्टी बंद केली." : (userLanguage === 'Hindi' ? "रीडिंग रूलर बंद किया।" : "Reading ruler disabled."))
          );
        }
      });
      break;

    case 'FOCUS':
      chrome.tabs.sendMessage(tab.id, { action: 'TOGGLE_SPOTLIGHT' }, async (response) => {
        if (response && response.success) {
          await chrome.storage.local.set({ state_focus: response.result });
          updateBadgeStates();
          speakResponse(response.result ? 
            (userLanguage === 'Marathi' ? "फोकस मोड सुरू केला." : (userLanguage === 'Hindi' ? "फोकस मोड शुरू किया।" : "Focus spotlight enabled.")) : 
            (userLanguage === 'Marathi' ? "फोकस मोड बंद केला." : (userLanguage === 'Hindi' ? "फोकस मोड बंद किया।" : "Focus spotlight disabled."))
          );
        }
      });
      break;

    case 'CONTRAST':
      chrome.tabs.sendMessage(tab.id, { action: 'TOGGLE_CONTRAST' }, async (response) => {
        if (response && response.success) {
          await chrome.storage.local.set({ state_contrast: response.result });
          updateBadgeStates();
          speakResponse(response.result ? 
            (userLanguage === 'Marathi' ? "अधिक काँट्रॅस्ट सुरू केला." : (userLanguage === 'Hindi' ? "उच्च कंट्रास्ट शुरू किया।" : "High contrast enabled.")) : 
            (userLanguage === 'Marathi' ? "सामान्य काँट्रॅस्ट पूर्ववत केला." : (userLanguage === 'Hindi' ? "सामान्य कंट्रास्ट बहाल किया।" : "High contrast disabled."))
          );
        }
      });
      break;

    case 'LARGE_TEXT':
      chrome.tabs.sendMessage(tab.id, { action: 'TOGGLE_LARGE_TEXT' }, async (response) => {
        if (response && response.success) {
          await chrome.storage.local.set({ state_large_text: response.result });
          updateBadgeStates();
          speakResponse(response.result ? 
            (userLanguage === 'Marathi' ? "अक्षरे मोठी केली." : (userLanguage === 'Hindi' ? "अक्षर बड़े किए।" : "Font size scaled up.")) : 
            (userLanguage === 'Marathi' ? "अक्षरे पूर्ववत लहान केली." : (userLanguage === 'Hindi' ? "अक्षर सामान्य किए।" : "Font size reset."))
          );
        }
      });
      break;

    case 'DYSLEXIA':
      chrome.tabs.sendMessage(tab.id, { action: 'TOGGLE_DYSLEXIA' }, async (response) => {
        if (response && response.success) {
          await chrome.storage.local.set({ state_dyslexia: response.result });
          updateBadgeStates();
          speakResponse(response.result ? 
            (userLanguage === 'Marathi' ? "डिस्लेक्सिया वाचन लेआउट सुरू केला." : (userLanguage === 'Hindi' ? "डिस्लेक्सिया अनुकूल लेआउट शुरू किया।" : "Dyslexia reader layout active.")) : 
            (userLanguage === 'Marathi' ? "सामान्य लेआउट पूर्ववत केला." : (userLanguage === 'Hindi' ? "सामान्य लेआउट बहाल किया।" : "Dyslexia layout disabled."))
          );
        }
      });
      break;

    case 'HIGHLIGHTS':
      chrome.tabs.sendMessage(tab.id, { action: 'TOGGLE_HIGHLIGHTS' }, async (response) => {
        if (response && response.success) {
          await chrome.storage.local.set({ state_highlight: response.result });
          updateBadgeStates();
          speakResponse(response.result ? 
            (userLanguage === 'Marathi' ? "दुवे ठळक केले." : (userLanguage === 'Hindi' ? "लिंक्स हाइलाइट किए।" : "Action targets highlighted.")) : 
            (userLanguage === 'Marathi' ? "ठळक दुवे बंद केले." : (userLanguage === 'Hindi' ? "हाइलाइट लिंक्स बंद किए।" : "Standard highlights restored."))
          );
        }
      });
      break;

    // 4. Form Guidance
    case 'FORM_HELP':
      addMessage('assistant', GREETINGS[userLanguage].guided);
      speakResponse(GREETINGS[userLanguage].guided);
      
      chrome.tabs.sendMessage(tab.id, { action: 'GET_FORM_DESC' }, (response) => {
        if (response && response.success && response.result) {
          addMessage('assistant', response.result);
          speakResponse(response.result);
        } else {
          const failMsg = userLanguage === 'Marathi' ? "मला या पानावरील फॉर्मची रचना समजली नाही." : (userLanguage === 'Hindi' ? "मुझे इस पृष्ठ के फॉर्म की संरचना समझ नहीं आई।" : "Sorry, I couldn't analyze the forms.");
          addMessage('assistant', failMsg);
          speakResponse(failMsg);
        }
      });
      break;

    // 5. Deep semantic page summary
    case 'EXPLAIN_PAGE':
      handleDeepExplanation(userLanguage === 'Marathi' ? "या लेखाचा सारांश मराठीत समजावून सांग" : (userLanguage === 'Hindi' ? "इस लेख का सारांश हिंदी में समझाओ" : "Explain what this article is about in simple terms"));
      break;

    default:
      console.warn(`Unhandled action intent: ${intent}`);
  }
}

// Reload storage properties and refresh UI toggles
async function updateBadgeStates() {
  const data = await chrome.storage.local.get([
    'state_contrast',
    'state_ruler',
    'state_focus',
    'state_large_text',
    'state_dyslexia',
    'state_highlight'
  ]);
  updateBadges(data);
}

// Scrape page context and invoke Gemini API call
async function handleDeepExplanation(customQuery) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.id) {
    addMessage('assistant', GREETINGS[userLanguage].noTab);
    return;
  }

  showChatLoading();
  speakResponse(GREETINGS[userLanguage].explaining);

  // Scrape text first
  chrome.tabs.sendMessage(tab.id, { action: 'GET_PAGE_TEXT' }, (response) => {
    const pageText = (response && response.success) ? response.result : "No page content available";
    
    // Call background service worker to fetch LLM response
    chrome.runtime.sendMessage({
      type: 'GEMINI_CALL',
      prompt: customQuery,
      context: pageText
    }, (apiResponse) => {
      // addMessage automatically removes the loading shimmer
      if (apiResponse && apiResponse.success) {
        addMessage('assistant', apiResponse.text);
        speakResponse(apiResponse.text);
      } else {
        const errorReply = apiResponse ? apiResponse.text : "An unexpected error occurred.";
        addMessage('assistant', errorReply);
        speakResponse(errorReply);
      }
    });
  });
}
