// content.js - Content Script for Inclusive Web Assistant
// Manages on-page accessibility visual layers, text scraper, and action triggers.
// Also owns and runs the Speech Recognition engine to resolve Manifest V3 permissions.

let rulerElement = null;
let spotlightElement = null;
let activeSpotlightTarget = null;
let isRulerActive = false;
let isSpotlightActive = false;
let hudTimeout = null;

// Speech Recognition states
let recognition = null;
let isRecognitionListening = false;
let isRecognitionStarting = false;
let wakeWordEnabledGlobal = false;
let preferredLang = 'en-US';

// Initialize overlay elements inside DOM
function createAccessibilityElements() {
  if (!rulerElement) {
    rulerElement = document.createElement('div');
    rulerElement.className = 'iwa-reading-ruler';
    document.body.appendChild(rulerElement);
  }
  if (!spotlightElement) {
    spotlightElement = document.createElement('div');
    spotlightElement.className = 'iwa-focus-spotlight';
    document.body.appendChild(spotlightElement);
  }
}

if (document.body) {
  createAccessibilityElements();
} else {
  document.addEventListener('DOMContentLoaded', createAccessibilityElements);
}

// Show a temporary accessibility HUD notice on the bottom-right page corner
function showHUD(message, duration = 3000) {
  const existingHUD = document.querySelector('.iwa-status-hud');
  if (existingHUD) {
    existingHUD.remove();
  }
  if (hudTimeout) {
    clearTimeout(hudTimeout);
  }

  const hud = document.createElement('div');
  hud.className = 'iwa-status-hud';
  hud.innerHTML = `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/>
      <path d="m9 12 2 2 4-4"/>
    </svg>
    <span>${message}</span>
  `;
  document.body.appendChild(hud);

  hudTimeout = setTimeout(() => {
    hud.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
    hud.style.opacity = '0';
    hud.style.transform = 'translateY(20px) scale(0.95)';
    setTimeout(() => hud.remove(), 300);
  }, duration);
}

function onMouseMoveRuler(e) {
  if (isRulerActive && rulerElement) {
    rulerElement.style.top = `${e.clientY - 20}px`;
  }
}

function onMouseOverSpotlight(e) {
  if (!isSpotlightActive || !spotlightElement) return;

  const target = e.target;
  const validTags = ['P', 'SPAN', 'LI', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'A', 'BUTTON', 'INPUT', 'TEXTAREA', 'IMG'];
  
  if (validTags.includes(target.tagName) && target !== spotlightElement && !target.classList.contains('iwa-status-hud')) {
    activeSpotlightTarget = target;
    const rect = target.getBoundingClientRect();
    const padding = 6;
    
    spotlightElement.style.top = `${rect.top + window.scrollY - padding}px`;
    spotlightElement.style.left = `${rect.left + window.scrollX - padding}px`;
    spotlightElement.style.width = `${rect.width + (padding * 2)}px`;
    spotlightElement.style.height = `${rect.height + (padding * 2)}px`;
    spotlightElement.style.display = 'block';
  }
}

// Scrape and extract readable page text
function getPageText() {
  const container = document.querySelector('article') || document.querySelector('main') || document.body;
  if (!container) return "";

  const tags = ['h1', 'h2', 'h3', 'p', 'li'];
  const elements = container.querySelectorAll(tags.join(','));
  
  let pageTitle = document.title;
  let textBlocks = [pageTitle];
  
  elements.forEach(el => {
    // Exclude header, footer, navigation bar elements
    const parentNav = el.closest('nav, header, footer, aside, .sidebar, #footer, #header, #nav, #menu');
    if (parentNav) return;
    
    const text = el.innerText.trim();
    if (text.length > 20) {
      textBlocks.push(text);
    }
  });

  return textBlocks.slice(0, 45).join('\n\n');
}

// Analyze webpage forms and present spoken description
function getFormDescription() {
  const forms = document.querySelectorAll('form');
  if (forms.length === 0) {
    const looseInputs = document.querySelectorAll('input, select, textarea');
    if (looseInputs.length > 0) {
      return describeFormFields("the page forms", looseInputs);
    }
    return "I couldn't find any forms on this webpage.";
  }

  let description = `I found ${forms.length} ${forms.length === 1 ? 'form' : 'forms'} on this page.\n\n`;
  forms.forEach((form, idx) => {
    const formName = form.getAttribute('name') || form.getAttribute('id') || `Form number ${idx + 1}`;
    const fields = form.querySelectorAll('input, select, textarea');
    description += `For the "${formName}":\n`;
    description += describeFormFields(formName, fields);
  });

  return description;
}

function describeFormFields(formName, fields) {
  let desc = "";
  let fieldIndex = 1;

  fields.forEach(field => {
    const type = field.getAttribute('type') || field.tagName.toLowerCase();
    if (type === 'hidden' || type === 'submit' || type === 'button' || type === 'image') return;

    let labelText = "";
    if (field.id) {
      const labelEl = document.querySelector(`label[for="${field.id}"]`);
      if (labelEl) labelText = labelEl.innerText.trim();
    }
    if (!labelText && field.closest('label')) {
      labelText = field.closest('label').innerText.trim();
    }
    if (!labelText) {
      labelText = field.getAttribute('placeholder') || field.getAttribute('aria-label') || field.getAttribute('name') || "Unnamed field";
    }

    const isRequired = field.hasAttribute('required') || field.getAttribute('aria-required') === 'true';
    const fieldTypeFriendly = getFriendlyFieldType(type);

    desc += `Field ${fieldIndex}: "${labelText}". This is a ${fieldTypeFriendly}. ${isRequired ? 'It is a required field.' : 'It is optional.'}\n`;
    fieldIndex++;
  });

  if (fieldIndex === 1) {
    return `This form doesn't seem to have any interactive fields to fill.`;
  }
  return desc;
}

function getFriendlyFieldType(type) {
  switch(type) {
    case 'email': return 'email address field';
    case 'password': return 'password input field';
    case 'tel': return 'phone number field';
    case 'number': return 'number entry field';
    case 'date': return 'date selector';
    case 'checkbox': return 'checkbox option';
    case 'radio': return 'multiple choice option';
    case 'select': return 'dropdown menu selector';
    case 'textarea': return 'large text area';
    default: return 'text entry field';
  }
}

// Scrape page image alt titles
function getImagesDescription() {
  const images = document.querySelectorAll('img');
  if (images.length === 0) return "No images found on this page.";
  let desc = "";
  let count = 0;
  images.forEach((img) => {
    if (img.width < 35 && img.height < 35) return;
    const alt = img.getAttribute('alt')?.trim();
    const title = img.getAttribute('title')?.trim();
    if (!alt && !title) return;
    count++;
    if (count > 5) return;
    desc += `Image ${count}: "${alt || title}". `;
  });
  if (count === 0) return "All images on the page are marked as decorative.";
  return `I found the following images on this webpage: ${desc}`;
}

// Locate buttons or links on page and focus
function findButtonOnPage(term) {
  const cleanTerm = term.toLowerCase().trim();
  const elements = document.querySelectorAll('button, a, input[type="button"], input[type="submit"], [role="button"]');
  let best = null;
  for (const el of elements) {
    const text = el.innerText?.trim().toLowerCase() || el.value?.trim().toLowerCase() || el.getAttribute('aria-label')?.trim().toLowerCase() || "";
    if (text.includes(cleanTerm)) {
      best = el;
      break;
    }
  }
  if (best) {
    best.scrollIntoView({ behavior: 'smooth', block: 'center' });
    best.focus();
    const origOutline = best.style.outline;
    best.style.outline = '4px solid #EF4444';
    setTimeout(() => { best.style.outline = origOutline; }, 3500);
    showHUD(`Found button: ${best.innerText || cleanTerm}`);
    return true;
  }
  showHUD(`Could not find button matching: ${term}`);
  return false;
}

// Auto click matches on page
function clickElementOnPage(term) {
  const cleanTerm = term.toLowerCase().trim();
  const elements = document.querySelectorAll('button, a, input, select, textarea, [role="button"]');
  let best = null;
  for (const el of elements) {
    const text = el.innerText?.trim().toLowerCase() || el.value?.trim().toLowerCase() || el.getAttribute('aria-label')?.trim().toLowerCase() || el.id?.trim().toLowerCase() || "";
    if (text.includes(cleanTerm)) {
      best = el;
      break;
    }
  }
  if (best) {
    best.scrollIntoView({ behavior: 'smooth', block: 'center' });
    best.click();
    showHUD(`Clicked: ${best.innerText || cleanTerm}`);
    return true;
  }
  showHUD(`Could not find element: ${term}`);
  return false;
}

function openLinkOnPage(term) {
  const cleanTerm = term.toLowerCase().trim();
  const links = document.querySelectorAll('a');
  let best = null;
  for (const link of links) {
    const text = link.innerText?.trim().toLowerCase() || link.getAttribute('aria-label')?.trim().toLowerCase() || "";
    if (text.includes(cleanTerm)) {
      best = link;
      break;
    }
  }
  if (best && best.href) {
    window.location.href = best.href;
    showHUD(`Opening link: ${best.innerText || cleanTerm}`);
    return true;
  }
  showHUD(`Could not find link matching: ${term}`);
  return false;
}

// Speech Recognition API Wrapper inside Content Script
function startSpeechRecognition(lang, wakeWordEnabled) {
  wakeWordEnabledGlobal = !!wakeWordEnabled;
  preferredLang = lang || 'en-US';

  // Guard against double start and InvalidStateError
  if (isRecognitionListening || isRecognitionStarting) {
    console.log("Speech recognition is already active or starting in content script.");
    return;
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    chrome.runtime.sendMessage({
      type: 'VOICE_LISTEN_ERROR',
      error: 'Speech recognition API not supported in this browser context.'
    });
    return;
  }

  isRecognitionStarting = true;

  if (!recognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      isRecognitionListening = true;
      isRecognitionStarting = false;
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
      console.warn("Content Script Speech Recognition Error:", event.error);
      isRecognitionListening = false;
      isRecognitionStarting = false;
      chrome.runtime.sendMessage({
        type: 'VOICE_LISTEN_ERROR',
        error: event.error
      });
    };

    recognition.onend = () => {
      isRecognitionListening = false;
      isRecognitionStarting = false;
      chrome.runtime.sendMessage({ type: 'VOICE_LISTEN_END' });

      // Auto-restart loop if wake word is active
      if (wakeWordEnabledGlobal) {
        setTimeout(() => {
          if (wakeWordEnabledGlobal && !isRecognitionListening && !isRecognitionStarting) {
            startSpeechRecognition(preferredLang, wakeWordEnabledGlobal);
          }
        }, 350);
      }
    };
  }

  recognition.lang = preferredLang;
  try {
    recognition.start();
  } catch (err) {
    isRecognitionStarting = false;
    isRecognitionListening = false;
    console.error("Failed to start SpeechRecognition in content script:", err);
    chrome.runtime.sendMessage({
      type: 'VOICE_LISTEN_ERROR',
      error: err.message
    });
  }
}

function stopSpeechRecognition() {
  wakeWordEnabledGlobal = false;
  isRecognitionStarting = false;
  if (recognition) {
    try {
      recognition.stop();
    } catch (err) {
      console.error("Error stopping speech recognition in content script:", err);
    }
  }
  isRecognitionListening = false;
}

// Interactive command map actions
const commands = {
  START_RECOGNITION: (data) => {
    startSpeechRecognition(data.lang, data.wakeWordEnabled);
    return true;
  },
  STOP_RECOGNITION: () => {
    stopSpeechRecognition();
    return true;
  },
  SCROLL_DOWN: () => {
    window.scrollBy({ top: window.innerHeight * 0.6, behavior: 'smooth' });
    showHUD("Scrolling down");
  },
  SCROLL_UP: () => {
    window.scrollBy({ top: -window.innerHeight * 0.6, behavior: 'smooth' });
    showHUD("Scrolling up");
  },
  GO_TO_TOP: () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showHUD("Scrolling to top");
    return true;
  },
  TOGGLE_RULER: (data) => {
    createAccessibilityElements();
    isRulerActive = data.state !== undefined ? data.state : !isRulerActive;
    
    if (isRulerActive) {
      rulerElement.style.display = 'block';
      window.addEventListener('mousemove', onMouseMoveRuler);
      showHUD("Reading Ruler active");
    } else {
      rulerElement.style.display = 'none';
      window.removeEventListener('mousemove', onMouseMoveRuler);
      showHUD("Reading Ruler off");
    }
    return isRulerActive;
  },
  TOGGLE_SPOTLIGHT: (data) => {
    createAccessibilityElements();
    isSpotlightActive = data.state !== undefined ? data.state : !isSpotlightActive;
    
    if (isSpotlightActive) {
      window.addEventListener('mouseover', onMouseOverSpotlight);
      showHUD("Focus spotlight active");
    } else {
      spotlightElement.style.display = 'none';
      window.removeEventListener('mouseover', onMouseOverSpotlight);
      showHUD("Focus spotlight off");
    }
    return isSpotlightActive;
  },
  TOGGLE_DYSLEXIA: (data) => {
    const active = data.state !== undefined ? data.state : !document.body.classList.contains('iwa-dyslexia-mode');
    document.body.classList.toggle('iwa-dyslexia-mode', active);
    showHUD(active ? "OpenDyslexic font active" : "Dyslexia font off");
    return active;
  },
  TOGGLE_LARGE_TEXT: (data) => {
    const active = data.state !== undefined ? data.state : !document.body.classList.contains('iwa-large-text-mode');
    document.body.classList.toggle('iwa-large-text-mode', active);
    showHUD(active ? "Large Text active" : "Standard text restored");
    return active;
  },
  TOGGLE_CONTRAST: (data) => {
    const active = data.state !== undefined ? data.state : !document.body.classList.contains('iwa-high-contrast-mode');
    document.body.classList.toggle('iwa-high-contrast-mode', active);
    showHUD(active ? "High Contrast active" : "Standard contrast restored");
    return active;
  },
  TOGGLE_HIGHLIGHTS: (data) => {
    const active = data.state !== undefined ? data.state : !document.body.classList.contains('iwa-highlight-actions');
    document.body.classList.toggle('iwa-highlight-actions', active);
    showHUD(active ? "Large Buttons active" : "Standard outlines restored");
    return active;
  },
  TOGGLE_SPACING: (data) => {
    const active = data.state !== undefined ? data.state : !document.body.classList.contains('iwa-line-spacing-mode');
    document.body.classList.toggle('iwa-line-spacing-mode', active);
    showHUD(active ? "Line Spacing active" : "Standard spacing restored");
    return active;
  },
  GET_PAGE_TEXT: () => {
    return getPageText();
  },
  GET_FORM_DESC: () => {
    showHUD("Analyzing form guidance");
    return getFormDescription();
  },
  PING: () => {
    return 'PONG';
  },
  HIGHLIGHT_TEXT: (data) => {
    highlightTextOnPage(data.text);
    return true;
  },
  CLEAR_HIGHLIGHT: () => {
    clearHighlight();
    return true;
  },
  DETECT_LANG: () => {
    return detectWebpageLanguage();
  },
  GET_IMAGES_DESC: () => {
    return getImagesDescription();
  },
  FIND_BUTTON: (data) => {
    return findButtonOnPage(data.term || "");
  },
  CLICK_ELEMENT: (data) => {
    return clickElementOnPage(data.term || "");
  },
  OPEN_LINK: (data) => {
    return openLinkOnPage(data.term || "");
  }
};

// Text highlighters for TTS tracking
let currentHighlightedElement = null;
let originalBackground = "";
let originalTransition = "";

function highlightTextOnPage(text) {
  clearHighlight();
  if (!text) return;

  const elements = document.querySelectorAll('h1, h2, h3, p, li, span');
  let bestMatch = null;
  let maxSimilarity = 0;
  const cleanText = text.trim().toLowerCase();

  for (const el of elements) {
    const elText = el.innerText.trim().toLowerCase();
    if (!elText || elText.length < 5) continue;

    if (elText === cleanText) {
      bestMatch = el;
      break;
    }
    if (elText.includes(cleanText) || cleanText.includes(elText)) {
      const sim = Math.min(elText.length, cleanText.length) / Math.max(elText.length, cleanText.length);
      if (sim > maxSimilarity) {
        maxSimilarity = sim;
        bestMatch = el;
      }
    }
  }

  if (bestMatch) {
    currentHighlightedElement = bestMatch;
    originalBackground = bestMatch.style.backgroundColor;
    originalTransition = bestMatch.style.transition;

    bestMatch.style.transition = 'background-color 0.25s ease';
    bestMatch.style.backgroundColor = 'rgba(37, 99, 235, 0.18)'; 
    bestMatch.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

function clearHighlight() {
  if (currentHighlightedElement) {
    currentHighlightedElement.style.backgroundColor = originalBackground;
    currentHighlightedElement.style.transition = originalTransition;
    currentHighlightedElement = null;
  }
}

// Detect page languages
function detectWebpageLanguage() {
  let htmlLang = (document.documentElement.lang || "").toLowerCase().trim();
  if (htmlLang.startsWith('hi')) return 'Hindi';
  if (htmlLang.startsWith('mr')) return 'Marathi';
  if (htmlLang.startsWith('en')) return 'English';
  
  const contentLangMeta = document.querySelector('meta[http-equiv="content-language"]') || document.querySelector('meta[name="language"]');
  if (contentLangMeta) {
    const metaLang = (contentLangMeta.getAttribute('content') || contentLangMeta.getAttribute('value') || "").toLowerCase().trim();
    if (metaLang.startsWith('hi')) return 'Hindi';
    if (metaLang.startsWith('mr')) return 'Marathi';
    if (metaLang.startsWith('en')) return 'English';
  }
  
  const title = document.title || "";
  if (/[\u0900-\u097F]/.test(title)) {
    return 'Devanagari';
  }
  return 'English';
}

// Clean up duplicate message receivers
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (commands[request.action]) {
    try {
      const result = commands[request.action](request.data || {});
      sendResponse({ success: true, result: result });
    } catch (err) {
      console.error(`Error executing content action ${request.action}:`, err);
      sendResponse({ success: false, error: err.message });
    }
  } else {
    sendResponse({ success: false, error: `Action '${request.action}' not found in content script` });
  }
  return true;
});
