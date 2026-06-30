import React, { useState, useEffect, useRef } from 'react';
import { 
  BookOpen, Eye, User, Settings, Sun, Moon, 
  Volume2, Languages, Mic, Target, Sparkles, Search, 
  Ruler, X, ChevronDown, Check, RotateCcw, 
  Square, Play, Pause, SkipForward, SkipBack, Heart, AlignJustify, ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// SVG Logo Symbol
const LogoSymbol = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="w-5 h-5 flex-shrink-0">
    <defs>
      <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style={{ stopColor: '#2563EB' }} />
        <stop offset="50%" style={{ stopColor: '#10b981' }} />
        <stop offset="100%" style={{ stopColor: '#EF4444' }} />
      </linearGradient>
    </defs>
    <circle cx="12" cy="12" r="10" stroke="url(#logoGrad)" strokeWidth="3" fill="none" />
    <path d="M12 7v10M8 12h8" stroke="url(#logoGrad)" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="12" cy="12" r="1.5" fill="url(#logoGrad)" />
  </svg>
);

// Localization data
const LOCALIZATION = {
  English: {
    appTitle: "Accessibility Assistant",
    onboardWelcomeTitle: "Personalize Your Browsing Helper",
    onboardWelcomeSubtitle: "Select options to calibrate the assistant companion.",
    onboardContinue: "Continue",
    onboardProfileTitle: "Select Accessibility Profile",
    onboardSaveStart: "Save & Start",
    settingsTitle: "Settings",
    labelSettingsLang: "Language",
    labelSettingsProfile: "Profile",
    labelSettingsTheme: "Theme",
    themeLight: "Light",
    themeDark: "Dark",
    saveBtn: "Save",
    resetBtn: "Reset All",
    resetPreferencesBtn: "Reset Assistant Preferences",
    resetSuccess: "✓ Settings reset successfully",
    toastActivated: "Activated",
    toastEnabled: "Enabled",
    toastDisabled: "Disabled",
    saved: "Preferences saved!",
    
    statusReady: "Ready",
    statusListening: "Listening",
    statusThinking: "Thinking",
    statusSpeaking: "Speaking",

    profile_vision_name: "Low Vision",
    profile_vision_desc: "Bigger fonts, high contrast, zoom",
    profile_adhd_name: "ADHD",
    profile_adhd_desc: "Spotlight focus and simplified texts",
    profile_dyslexia_name: "Dyslexia",
    profile_dyslexia_desc: "OpenDyslexic font layout comfort",
    profile_senior_name: "Senior Citizen",
    profile_senior_desc: "Large action buttons and reading speech",

    tool_magnifier_name: "Magnifier",
    tool_magnifier_desc: "Zoom webpage size",
    tool_large_text_name: "Text Size",
    tool_large_text_desc: "Bigger page fonts",
    tool_contrast_name: "High Contrast",
    tool_contrast_desc: "Contrast color layout",
    tool_highlight_name: "Large Buttons",
    tool_highlight_desc: "Outline interactive elements",
    tool_read_aloud_name: "AI Reading",
    tool_read_aloud_desc: "Speak webpage content",
    tool_translate_name: "Translate",
    tool_translate_desc: "Translate page text",
    tool_voice_cmd_name: "AI Agent",
    tool_voice_cmd_desc: "Mic spoken controls",
    tool_focus_name: "Focus Mode",
    tool_focus_desc: "Dimmable Spotlight guide",
    tool_ruler_name: "Reading Ruler",
    tool_ruler_desc: "Cursor horizontal guide",
    tool_dyslexia_name: "OpenDyslexic",
    tool_dyslexia_desc: "Readable layout font",
    tool_spacing_name: "Line Spacing",
    tool_spacing_desc: "Wide text line heights",
    tool_simplify_text_name: "Hide Distractions",
    tool_simplify_text_desc: "Explain complex layouts",
    tool_summary_name: "AI Summary",
    tool_summary_desc: "Summarize webpage points"
  },
  Hindi: {
    appTitle: "एक्सेसिबिलिटी असिस्टेंट",
    onboardWelcomeTitle: "असिस्टेंट को अनुकूलित करें",
    onboardWelcomeSubtitle: "ब्राउज़िंग अनुभव को बेहतर बनाने के लिए विकल्प चुनें।",
    onboardContinue: "जारी रखें",
    onboardProfileTitle: "प्रोफ़ाइल चुनें",
    onboardSaveStart: "सहेजें और शुरू करें",
    settingsTitle: "सेटिंग्स",
    labelSettingsLang: "भाषा",
    labelSettingsProfile: "प्रोफ़ाइल",
    labelSettingsTheme: "थीम",
    themeLight: "लाइट",
    themeDark: "डार्क",
    saveBtn: "सहेजें",
    resetBtn: "रीसेट करें",
    resetPreferencesBtn: "प्राथमिकताएं रीसेट करें",
    resetSuccess: "✓ सेटिंग्स सफलतापूर्वक रीसेट की गईं",
    toastActivated: "सक्रिय किया गया",
    toastEnabled: "सक्षम",
    toastDisabled: "अक्षम",
    saved: "प्राथमिकताएं सहेज ली गईं!",
    
    statusReady: "तैयार",
    statusListening: "सुन रहा है",
    statusThinking: "सोच रहा है",
    statusSpeaking: "बोल रहा है",

    profile_vision_name: "अल्प दृष्टि",
    profile_vision_desc: "बड़ा पाठ, उच्च कंट्रास्ट, ज़ूम",
    profile_adhd_name: "एडीएचडी",
    profile_adhd_desc: "स्पॉटलाइट फोकस और सरल पाठ",
    profile_dyslexia_name: "डिस्लेक्सिया",
    profile_dyslexia_desc: "डिस्लेक्सिया फ़ॉन्ट कम्फर्ट",
    profile_senior_name: "वरिष्ठ नागरिक",
    profile_senior_desc: "बड़े बटन और बोलकर पढ़ना",

    tool_magnifier_name: "आवर्धक",
    tool_magnifier_desc: "वेबपेज आकार ज़ूम करें",
    tool_large_text_name: "पाठ आकार",
    tool_large_text_desc: "बड़ा पेज फ़ॉन्ट",
    tool_contrast_name: "उच्च कंट्रास्ट",
    tool_contrast_desc: "कंट्रास्ट रंग योजना",
    tool_highlight_name: "बड़े बटन",
    tool_highlight_desc: "सक्रिय तत्वों को हाइलाइट करें",
    tool_read_aloud_name: "एआई रीडिंग",
    tool_read_aloud_desc: "पेज का पाठ सुनें",
    tool_translate_name: "अनुवाद",
    tool_translate_desc: "पेज पाठ अनुवाद",
    tool_voice_cmd_name: "एआई एजेंट",
    tool_voice_cmd_desc: "बोलकर नियंत्रण सक्रिय करें",
    tool_focus_name: "फोकस मोड",
    tool_focus_desc: "स्पॉटलाइट मार्गदर्शन",
    tool_ruler_name: "रीडिंग रूलर",
    tool_ruler_desc: "क्षैतिज गाइड पट्टी",
    tool_dyslexia_name: "डिस्लेक्सिया फ़ॉन्ट",
    tool_dyslexia_desc: "आसान पठन फ़ॉन्ट",
    tool_spacing_name: "लाइन रिक्ति",
    tool_spacing_desc: "लाइनों के बीच का अंतर बढ़ाएं",
    tool_simplify_text_name: "सरल करें",
    tool_simplify_text_desc: "जटिल शब्दों को सरल बनाएं",
    tool_summary_name: "एआई सारांश",
    tool_summary_desc: "पेज के मुख्य बिंदु प्राप्त करें"
  },
  Marathi: {
    appTitle: "एक्सेसिबिलिटी असिस्टंट",
    onboardWelcomeTitle: "सहाय्यक वैयक्तिकृत करा",
    onboardWelcomeSubtitle: "उत्तम अनुभवासाठी पर्याय निवडा.",
    onboardContinue: "पुढे जा",
    onboardProfileTitle: "प्रोफाईल निवडा",
    onboardSaveStart: "जतन करा आणि सुरू करा",
    settingsTitle: "सेटिंग्ज",
    labelSettingsLang: "भाषा",
    labelSettingsProfile: "प्रोफाईल",
    labelSettingsTheme: "थीम",
    themeLight: "लाइट",
    themeDark: "डार्क",
    saveBtn: "जतन करा",
    resetBtn: "रीसेट करा",
    resetPreferencesBtn: "पसंती रीसेट करा",
    resetSuccess: "✓ सेटिंग्ज रीसेट केल्या",
    toastActivated: "सुरू केले",
    toastEnabled: "सुरू केले",
    toastDisabled: "बंद केले",
    saved: "पसंती जतन केली!",
    
    statusReady: "तयार",
    statusListening: "ऐकत आहे",
    statusThinking: "विचार करत आहे",
    statusSpeaking: "बोलत आहे",

    profile_vision_name: "कमी दृष्टी",
    profile_vision_desc: "मोठा मजकूर, अधिक काँट्रॅस्ट, भिंग",
    profile_adhd_name: "एडीएचडी",
    profile_adhd_desc: "स्पॉटलाइट फोकस आणि सोपा मजकूर",
    profile_dyslexia_name: "डिस्लेक्सिया",
    profile_dyslexia_desc: "डिस्लेक्सिया फॉन्ट लेआउट कम्फर्ट",
    profile_senior_name: "ज्येष्ठ नागरिक",
    profile_senior_desc: "मोठे बटणे आणि मोठ्याने वाचन",

    tool_magnifier_name: "भिंग",
    tool_magnifier_desc: "वेबपेज आकार झूम करा",
    tool_large_text_name: "अक्षरांचा आकार",
    tool_large_text_desc: "मोठी अक्षरे",
    tool_contrast_name: "अधिक काँट्रॅस्ट",
    tool_contrast_desc: "काँट्रॅस्ट रंग मांडणी",
    tool_highlight_name: "मोठे बटणे",
    tool_highlight_desc: "पानावरील दुवे ठळक करा",
    tool_read_aloud_name: "एआई वाचन",
    tool_read_aloud_desc: "पानावरील मजकूर ऐका",
    tool_translate_name: "भाषांतर",
    tool_translate_desc: "पानाचा अनुवाद करा",
    tool_voice_cmd_name: "एआय एजंट",
    tool_voice_cmd_desc: "आवाज आदेश सुरू करा",
    tool_focus_name: "फोकस मोड",
    tool_focus_desc: "स्पॉटलाइट मार्गदर्शक",
    tool_ruler_name: "वाचन मोजपट्टी",
    tool_ruler_desc: "आडवी मार्गदर्शक पट्टी",
    tool_dyslexia_name: "डिस्लेक्सिया फॉन्ट",
    tool_dyslexia_desc: "वाचायला सोपा फॉन्ट",
    tool_spacing_name: "ओळींमधील अंतर",
    tool_spacing_desc: "ओळींमधील अंतर वाढवा",
    tool_simplify_text_name: "सोपे करा",
    tool_simplify_text_desc: "कठीण शब्दांचे स्पष्टीकरण",
    tool_summary_name: "एआय सारांश",
    tool_summary_desc: "पानाचा सारांश मिळवा"
  }
};

// Safe chrome helper storage functions
const getChromeStorage = (keys, callback) => {
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    chrome.storage.local.get(keys, callback);
  } else {
    const result = {};
    keys.forEach(k => {
      const v = localStorage.getItem(k);
      result[k] = v ? (v === 'true' ? true : v === 'false' ? false : v) : undefined;
    });
    callback(result);
  }
};

const setChromeStorage = (data, callback) => {
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    chrome.storage.local.set(data, callback);
  } else {
    Object.entries(data).forEach(([k, v]) => {
      localStorage.setItem(k, String(v));
    });
    if (callback) callback();
  }
};

const sendTabMessage = (action, data = {}, callback) => {
  if (typeof chrome !== 'undefined' && chrome.tabs) {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs && tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, { action, data }, (response) => {
          const err = chrome.runtime.lastError;
          if (callback) callback(response);
        });
      } else {
        if (callback) callback(null);
      }
    });
  } else {
    if (callback) callback({ success: true, result: true });
  }
};

// Define profile tool configs mapping
const PROFILE_ACTIVE_TOOLS = {
  vision: ['magnifier', 'large-text', 'contrast', 'read-aloud', 'voice-cmd'],
  dyslexia: ['dyslexia', 'ruler', 'spacing', 'read-aloud'],
  adhd: ['focus', 'simplify-text', 'ruler', 'summary'],
  senior: ['highlight', 'voice-cmd', 'translate', 'read-aloud']
};

const TOOL_COLORS = {
  dyslexia: '#2563EB',
  spacing: '#2563EB',
  'read-aloud': '#2563EB',
  translate: '#2563EB',
  'simplify-text': '#EF4444',
  'voice-cmd': '#2563EB',
  focus: '#EF4444',
  contrast: '#EF4444',
  highlight: '#10B981',
  ruler: '#10B981',
  magnifier: '#10B981',
  'large-text': '#2563EB',
  summary: '#EF4444'
};

const getToolDisplayNameAndDesc = (toolId, profileId, dict) => {
  if (profileId === 'vision') {
    if (toolId === 'magnifier') return { name: dict.tool_magnifier_name, desc: dict.tool_magnifier_desc };
    if (toolId === 'large-text') return { name: dict.tool_large_text_name, desc: dict.tool_large_text_desc };
    if (toolId === 'contrast') return { name: dict.tool_contrast_name, desc: dict.tool_contrast_desc };
    if (toolId === 'read-aloud') return { name: "Read Page", desc: dict.tool_read_aloud_desc };
    if (toolId === 'voice-cmd') return { name: "AI Agent", desc: dict.tool_voice_cmd_desc };
  }
  if (profileId === 'dyslexia') {
    if (toolId === 'dyslexia') return { name: "OpenDyslexic", desc: dict.tool_dyslexia_desc };
    if (toolId === 'ruler') return { name: "Reading Guide", desc: dict.tool_ruler_desc };
    if (toolId === 'spacing') return { name: "Spacing", desc: dict.tool_spacing_desc };
    if (toolId === 'read-aloud') return { name: "AI Reading", desc: dict.tool_read_aloud_desc };
  }
  if (profileId === 'adhd') {
    if (toolId === 'focus') return { name: "Focus", desc: dict.tool_focus_desc };
    if (toolId === 'simplify-text') return { name: "Hide Distractions", desc: dict.tool_simplify_text_desc };
    if (toolId === 'ruler') return { name: "Reading Guide", desc: dict.tool_ruler_desc };
    if (toolId === 'summary') return { name: "AI Summary", desc: dict.tool_summary_desc };
  }
  if (profileId === 'senior') {
    if (toolId === 'highlight') return { name: "Large Buttons", desc: dict.tool_highlight_desc };
    if (toolId === 'voice-cmd') return { name: "Voice", desc: dict.tool_voice_cmd_desc };
    if (toolId === 'translate') return { name: "Translate", desc: dict.tool_translate_desc };
    if (toolId === 'read-aloud') return { name: "AI Reading", desc: dict.tool_read_aloud_desc };
  }
  return {
    name: dict[`tool_${toolId.replace(/-/g, '_')}_name`] || toolId,
    desc: dict[`tool_${toolId.replace(/-/g, '_')}_desc`] || ""
  };
};

export default function Popup() {
  const [onboardingCompleted, setOnboardingCompleted] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(1);
  const [language, setLanguage] = useState('English');
  const [profile, setProfile] = useState('vision');
  
  const [toggles, setToggles] = useState({
    contrast: false,
    ruler: false,
    focus: false,
    'large-text': false,
    dyslexia: false,
    highlight: false,
    spacing: false,
    magnifier: false,
    'voice-cmd': false,
    summary: false
  });

  const [isListening, setIsListening] = useState(false);
  const [statusBadge, setStatusBadge] = useState('Ready'); // Ready, Listening, Thinking, Speaking

  const [ttsState, setTtsState] = useState('stopped'); // speaking, paused, stopped
  const [ttsProgress, setTtsProgress] = useState({ index: 0, total: 0 });

  const [showSettings, setShowSettings] = useState(false);
  const [showAIDrawer, setShowAIDrawer] = useState(false);
  const [showAbout, setShowAbout] = useState(false);

  const [aiQuery, setAiQuery] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const [voiceGender, setVoiceGender] = useState('female');
  const [voiceSpeed, setVoiceSpeed] = useState('normal');
  const [voiceStyle, setVoiceStyle] = useState('Friendly');
  const [themeMode, setThemeMode] = useState('light');
  const [wakeWordEnabled, setWakeWordEnabled] = useState(false);

  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToast] = useState(false);

  // Sync state on load
  useEffect(() => {
    getChromeStorage([
      'onboarding_completed',
      'preferred_language',
      'preferred_profile',
      'state_contrast',
      'state_ruler',
      'state_focus',
      'state_large_text',
      'state_dyslexia',
      'state_highlight',
      'state_spacing',
      'state_zoom',
      'theme_pref',
      'voice_gender',
      'voice_speed_preset',
      'voice_style',
      'wake_word_enabled'
    ], (data) => {
      if (data.onboarding_completed) {
        setOnboardingCompleted(true);
      }
      if (data.preferred_language) {
        setLanguage(data.preferred_language);
      }
      if (data.preferred_profile) {
        setProfile(data.preferred_profile);
      }
      
      setToggles({
        contrast: !!data.state_contrast,
        ruler: !!data.state_ruler,
        focus: !!data.state_focus,
        'large-text': !!data.state_large_text,
        dyslexia: !!data.state_dyslexia,
        highlight: !!data.state_highlight,
        spacing: !!data.state_spacing,
        magnifier: !!data.state_zoom,
        'voice-cmd': false,
        summary: false
      });

      if (data.voice_gender) setVoiceGender(data.voice_gender);
      if (data.voice_speed_preset) setVoiceSpeed(data.voice_speed_preset);
      if (data.voice_style) setVoiceStyle(data.voice_style);
      setWakeWordEnabled(!!data.wake_word_enabled);

      const localTheme = data.theme_pref || 'light';
      setThemeMode(localTheme);
      updateThemeClasses(localTheme);

      updatePopupBodyOverrides({
        state_contrast: !!data.state_contrast,
        state_large_text: !!data.state_large_text,
        state_dyslexia: !!data.state_dyslexia
      });
    });

    if (typeof chrome !== 'undefined' && chrome.runtime) {
      chrome.runtime.sendMessage({ type: 'GET_TTS_STATUS' }, (response) => {
        const err = chrome.runtime.lastError;
        if (response) {
          setTtsState(response.status);
          setTtsProgress({ index: response.index, total: response.total });
          if (response.status === 'speaking') setStatusBadge('Speaking');
        }
      });

      const messageListener = (message) => {
        if (message.type === 'TTS_STATUS') {
          setTtsState(message.status);
          setTtsProgress({ index: message.index, total: message.total });
          if (message.status === 'speaking') setStatusBadge('Speaking');
          else if (message.status === 'stopped') setStatusBadge('Ready');
        } else if (message.type === 'TTS_PROMPT_LANGUAGE') {
          setShowAIDrawer(true);
          setAiQuery("Read Page Request");
          setAiResponse(`LANGUAGE_PROMPT|${message.detectedLang}|${message.text}`);
        } else if (message.type === 'VOICE_STATUS') {
          if (message.status === 'listening') {
            setIsListening(true);
            setStatusBadge('Listening');
          } else if (message.status === 'thinking') {
            setStatusBadge('Thinking');
          } else if (message.status === 'speaking') {
            setStatusBadge('Speaking');
          } else if (message.status === 'ready') {
            setIsListening(false);
            setStatusBadge('Ready');
          } else if (message.status === 'error') {
            setIsListening(false);
            setStatusBadge('Ready');
            if (message.error === 'not-allowed') {
              const msg = language === 'Marathi' ? "व्हॉइस असिस्टंटसाठी मायक्रोफोन परवानगी आवश्यक आहे." : (language === 'Hindi' ? "वॉयस असिस्टेंट के लिए माइक्रोफ़ोन अनुमति आवश्यक है।" : "Microphone permission required for Voice Assistant.");
              triggerToast("× Mic Permission Denied");
              setAiQuery("Mic Error");
              setAiResponse(msg);
              speakResponse(msg);
            }
          }
        } else if (message.type === 'VOICE_RESULT') {
          setAiQuery(message.text);
          setAiResponse('...');
          setAiLoading(true);
          setShowAIDrawer(true);
        } else if (message.type === 'VOICE_RESPONSE') {
          setAiResponse(message.text);
          setAiLoading(false);
        }
      };

      chrome.runtime.onMessage.addListener(messageListener);
      return () => {
        chrome.runtime.onMessage.removeListener(messageListener);
      };
    }
  }, [language]);

  const updatePopupBodyOverrides = (data) => {
    document.body.classList.toggle('iwa-high-contrast-mode', !!data.state_contrast);
    document.body.classList.toggle('iwa-large-text-mode', !!data.state_large_text);
    document.body.classList.toggle('iwa-dyslexia-mode', !!data.state_dyslexia);
  };

  const updateThemeClasses = (theme) => {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    document.body.classList.toggle('light-theme-override', isDark);
  };

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2400);
  };

  const speakResponse = (text) => {
    if (typeof chrome !== 'undefined' && chrome.runtime) {
      let langCode = 'en-US';
      if (language === 'Marathi') langCode = 'mr-IN';
      else if (language === 'Hindi') langCode = 'hi-IN';
      
      chrome.runtime.sendMessage({ type: 'SPEAK', text, lang: langCode }, () => {
        const err = chrome.runtime.lastError;
      });
    }
  };

  // Toggle Continuous Wake Word detection with background
  useEffect(() => {
    if (typeof chrome === 'undefined' || !chrome.runtime) return;

    if (wakeWordEnabled && onboardingCompleted && !showSettings && !showAbout) {
      let selectedLanguage = 'en-US';
      if (language === 'Marathi') selectedLanguage = 'mr-IN';
      else if (language === 'Hindi') selectedLanguage = 'hi-IN';

      chrome.runtime.sendMessage({
        type: 'START_RECOGNITION',
        lang: selectedLanguage,
        wakeWordEnabled: true
      });
    } else {
      chrome.runtime.sendMessage({ type: 'STOP_RECOGNITION' });
    }

    return () => {
      if (typeof chrome !== 'undefined' && chrome.runtime) {
        chrome.runtime.sendMessage({ type: 'STOP_RECOGNITION' });
      }
    };
  }, [language, wakeWordEnabled, onboardingCompleted, showSettings, showAbout]);

  const toggleVoiceListening = () => {
    if (typeof chrome === 'undefined' || !chrome.runtime) return;

    if (isListening) {
      chrome.runtime.sendMessage({ type: 'STOP_RECOGNITION' });
    } else {
      let selectedLanguage = 'en-US';
      if (language === 'Marathi') selectedLanguage = 'mr-IN';
      else if (language === 'Hindi') selectedLanguage = 'hi-IN';

      chrome.runtime.sendMessage({ type: 'STOP' }, () => { const err = chrome.runtime.lastError; });

      chrome.runtime.sendMessage({
        type: 'START_RECOGNITION',
        lang: selectedLanguage,
        wakeWordEnabled: wakeWordEnabled
      });
    }
  };

  const triggerAISummary = () => {
    setAiLoading(true);
    setShowAIDrawer(true);
    setAiQuery("Generate Page Summary");
    setAiResponse("");

    sendTabMessage('GET_PAGE_TEXT', {}, (response) => {
      const pageContent = (response && response.success) ? response.result : "No content";
      chrome.runtime.sendMessage({
        type: 'GEMINI_CALL',
        prompt: "Summarize this page in a concise bulleted list of key points",
        context: pageContent
      }, (res) => {
        setAiLoading(false);
        if (res && res.success) {
          setAiResponse(res.text);
          speakResponse(res.text);
        } else {
          setAiResponse("I was unable to retrieve a summary for this website.");
          speakResponse("I was unable to retrieve a summary.");
        }
      });
    });
  };

  const toggleToolToggle = (toolId) => {
    const dict = getDict();
    
    if (toolId === 'summary') {
      triggerAISummary();
      return;
    }

    const currentVal = toggles[toolId];
    const finalActive = !currentVal;

    setToggles(prev => ({ ...prev, [toolId]: finalActive }));

    // Zoom adjustments
    if (toolId === 'magnifier') {
      if (typeof chrome !== 'undefined' && chrome.tabs) {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          if (tabs && tabs[0]) {
            const targetZoom = finalActive ? 1.4 : 1.0;
            chrome.tabs.setZoom(tabs[0].id, targetZoom, () => {
              setChromeStorage({ state_zoom: finalActive });
            });
          }
        });
      }
      triggerToast(`${dict.tool_magnifier_name} ${finalActive ? dict.toastEnabled : dict.toastDisabled}`);
      return;
    }

    if (toolId === 'read-aloud') {
      if (finalActive) {
        sendTabMessage('GET_PAGE_TEXT', {}, (response) => {
          if (response && response.success && response.result) {
            speakResponse(response.result);
          } else {
            triggerToast("Cannot read this page.");
          }
        });
      } else {
        chrome.runtime.sendMessage({ type: 'STOP' }, () => { const err = chrome.runtime.lastError; });
      }
      return;
    }

    if (toolId === 'voice-cmd') {
      toggleVoiceListening();
      return;
    }

    // Standard Styles
    let action = '';
    let storageKey = '';

    if (toolId === 'contrast') { action = 'TOGGLE_CONTRAST'; storageKey = 'state_contrast'; }
    else if (toolId === 'ruler') { action = 'TOGGLE_RULER'; storageKey = 'state_ruler'; }
    else if (toolId === 'focus') { action = 'TOGGLE_SPOTLIGHT'; storageKey = 'state_focus'; }
    else if (toolId === 'large-text') { action = 'TOGGLE_LARGE_TEXT'; storageKey = 'state_large_text'; }
    else if (toolId === 'dyslexia') { action = 'TOGGLE_DYSLEXIA'; storageKey = 'state_dyslexia'; }
    else if (toolId === 'highlight') { action = 'TOGGLE_HIGHLIGHTS'; storageKey = 'state_highlight'; }
    else if (toolId === 'spacing') { action = 'TOGGLE_SPACING'; storageKey = 'state_spacing'; }

    if (action) {
      setChromeStorage({ [storageKey]: finalActive }, () => {
        sendTabMessage(action, { state: finalActive });
        // Sync local popup style overrides
        updatePopupBodyOverrides({
          state_contrast: toolId === 'contrast' ? finalActive : toggles.contrast,
          state_large_text: toolId === 'large-text' ? finalActive : toggles['large-text'],
          state_dyslexia: toolId === 'dyslexia' ? finalActive : toggles.dyslexia
        });
      });
      triggerToast(`${dict[`tool_${toolId.replace(/-/g, '_')}_name`] || toolId} ${finalActive ? dict.toastEnabled : dict.toastDisabled}`);
    }
  };

  const applyProfile = (selectedProfile) => {
    setProfile(selectedProfile);
    setChromeStorage({ preferred_profile: selectedProfile });
    
    // Default config values for each profile
    const states = {
      contrast: false,
      ruler: false,
      focus: false,
      'large-text': false,
      dyslexia: false,
      highlight: false,
      spacing: false,
      magnifier: false
    };

    if (selectedProfile === 'vision') {
      states['large-text'] = true;
      states.contrast = true;
    } else if (selectedProfile === 'dyslexia') {
      states.dyslexia = true;
      states.spacing = true;
      states.ruler = true;
    } else if (selectedProfile === 'adhd') {
      states.focus = true;
      states.ruler = true;
    } else if (selectedProfile === 'senior') {
      states['large-text'] = true;
      states.highlight = true;
    }

    setToggles({
      contrast: states.contrast,
      ruler: states.ruler,
      focus: states.focus,
      'large-text': states['large-text'],
      dyslexia: states.dyslexia,
      highlight: states.highlight,
      spacing: states.spacing,
      magnifier: states.magnifier,
      'voice-cmd': false,
      summary: false
    });

    // Save to storage
    setChromeStorage({
      state_contrast: states.contrast,
      state_ruler: states.ruler,
      state_focus: states.focus,
      state_large_text: states['large-text'],
      state_dyslexia: states.dyslexia,
      state_highlight: states.highlight,
      state_spacing: states.spacing,
      state_zoom: states.magnifier
    });

    // Send to Tab
    sendTabMessage('TOGGLE_CONTRAST', { state: states.contrast });
    sendTabMessage('TOGGLE_RULER', { state: states.ruler });
    sendTabMessage('TOGGLE_SPOTLIGHT', { state: states.focus });
    sendTabMessage('TOGGLE_LARGE_TEXT', { state: states['large-text'] });
    sendTabMessage('TOGGLE_DYSLEXIA', { state: states.dyslexia });
    sendTabMessage('TOGGLE_HIGHLIGHTS', { state: states.highlight });
    sendTabMessage('TOGGLE_SPACING', { state: states.spacing });

    // Enforce 1.0 zoom initially
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs && tabs[0]) {
          chrome.tabs.setZoom(tabs[0].id, 1.0);
        }
      });
    }

    updatePopupBodyOverrides({
      state_contrast: states.contrast,
      state_large_text: states['large-text'],
      state_dyslexia: states.dyslexia
    });

    const localizedProfile = getDict()[`profile_${selectedProfile}_name`] || selectedProfile;
    const activeMsg = language === 'Marathi' ? `${localizedProfile} प्रोफाईल सुरू केली.` : (language === 'Hindi' ? `${localizedProfile} प्रोफ़ाइल सक्रिय की गई।` : `${localizedProfile} profile activated.`);
    triggerToast(activeMsg);
    speakResponse(activeMsg);
  };

  const resetAllSettings = async () => {
    const dict = getDict();
    
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs && tabs[0]) chrome.tabs.setZoom(tabs[0].id, 1.0);
      });
    }

    sendTabMessage('TOGGLE_CONTRAST', { state: false });
    sendTabMessage('TOGGLE_RULER', { state: false });
    sendTabMessage('TOGGLE_SPOTLIGHT', { state: false });
    sendTabMessage('TOGGLE_LARGE_TEXT', { state: false });
    sendTabMessage('TOGGLE_DYSLEXIA', { state: false });
    sendTabMessage('TOGGLE_HIGHLIGHTS', { state: false });
    sendTabMessage('TOGGLE_SPACING', { state: false });

    if (typeof chrome !== 'undefined' && chrome.runtime) {
      chrome.runtime.sendMessage({ type: 'STOP' }, () => { const err = chrome.runtime.lastError; });
    }

    await setChromeStorage({
      state_contrast: false,
      state_ruler: false,
      state_focus: false,
      state_large_text: false,
      state_dyslexia: false,
      state_highlight: false,
      state_spacing: false,
      state_zoom: false
    });

    setToggles({
      contrast: false,
      ruler: false,
      focus: false,
      'large-text': false,
      dyslexia: false,
      highlight: false,
      spacing: false,
      magnifier: false,
      'voice-cmd': false,
      summary: false
    });

    updatePopupBodyOverrides({
      state_contrast: false,
      state_large_text: false,
      state_dyslexia: false
    });

    triggerToast(dict.resetSuccess);
  };

  const resetOnboardingWizard = async () => {
    if (typeof chrome !== 'undefined' && chrome.runtime) {
      chrome.runtime.sendMessage({ type: 'STOP' }, () => { const err = chrome.runtime.lastError; });
    }
    if (typeof chrome !== 'undefined' && chrome.storage) {
      await chrome.storage.local.clear();
    } else {
      localStorage.clear();
    }

    setToggles({
      contrast: false,
      ruler: false,
      focus: false,
      'large-text': false,
      dyslexia: false,
      highlight: false,
      spacing: false,
      magnifier: false,
      'voice-cmd': false,
      summary: false
    });

    updatePopupBodyOverrides({
      state_contrast: false,
      state_large_text: false,
      state_dyslexia: false
    });

    setLanguage('English');
    setProfile('vision');
    setOnboardingStep(1);
    setOnboardingCompleted(false);
    setShowSettings(false);
  };

  const saveAdvancedConfigurations = () => {
    setChromeStorage({
      preferred_language: language,
      preferred_profile: profile,
      voice_gender: voiceGender,
      voice_speed_preset: voiceSpeed,
      voice_style: voiceStyle,
      wake_word_enabled: wakeWordEnabled
    });

    triggerToast("✓ Preferences Saved");
    setShowSettings(false);
  };

  const getDict = () => LOCALIZATION[language] || LOCALIZATION.English;

  // Onboarding wizard panels
  if (!onboardingCompleted) {
    return (
      <div className="w-[360px] h-[480px] bg-[#F8FAFC] flex flex-col justify-between p-6 select-none relative overflow-hidden font-sans">
        <div className="absolute top-0 right-0 w-44 h-44 bg-blue-100 rounded-full blur-3xl opacity-60 -z-10" />
        <div className="absolute bottom-0 left-0 w-44 h-44 bg-red-100 rounded-full blur-3xl opacity-50 -z-10" />

        {onboardingStep === 1 && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex-1 flex flex-col justify-between"
          >
            <div className="flex-1 flex flex-col justify-center items-center text-center mt-4">
              <LogoSymbol />
              <h1 className="text-xl font-bold mt-3 text-slate-800 tracking-tight leading-tight">
                Accessibility Assistant
              </h1>
              <p className="text-xs text-slate-500 mt-2 max-w-[240px] leading-relaxed">
                Welcome. Choose your language to initialize the companion.
              </p>

              <div className="w-full flex flex-col gap-2.5 mt-8 max-w-[280px]">
                {[
                  { id: 'English', label: 'English (US)', flag: '🇬🇧' },
                  { id: 'Hindi', label: 'हिन्दी (Hindi)', flag: '🇮🇳' },
                  { id: 'Marathi', label: 'मराठी (Marathi)', flag: '🇮🇳' }
                ].map((langItem) => (
                  <button
                    key={langItem.id}
                    onClick={() => setLanguage(langItem.id)}
                    className={`flex items-center justify-between p-3 rounded-xl border text-sm font-medium transition-all duration-200 ${
                      language === langItem.id 
                        ? 'border-blue-600 bg-blue-50/70 text-blue-600 shadow-sm' 
                        : 'border-slate-100 bg-white text-slate-700 hover:bg-slate-50/50'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span className="text-base leading-none">{langItem.flag}</span>
                      <span>{langItem.label}</span>
                    </span>
                    {language === langItem.id && <Check className="w-4 h-4 text-blue-650" />}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => setOnboardingStep(2)}
              className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white py-3.5 rounded-xl font-semibold text-sm shadow-md transition-all flex items-center justify-center gap-1.5"
            >
              {getDict().onboardContinue}
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}

        {onboardingStep === 2 && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex-1 flex flex-col justify-between h-full"
          >
            <div>
              <button 
                onClick={() => setOnboardingStep(1)}
                className="text-xs text-slate-400 hover:text-slate-600 flex items-center gap-1 mb-2 font-medium"
              >
                ← Back
              </button>
              <h2 className="text-base font-bold text-slate-800 tracking-tight">
                {getDict().onboardProfileTitle}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5 leading-normal">
                This configures the default helper tools.
              </p>
            </div>

            <div className="flex-1 overflow-y-auto pr-0.5 max-h-[250px] flex flex-col gap-2 my-4 scroll-thin">
              {[
                { id: 'vision', icon: Eye, color: 'text-green-600 bg-green-50/60' },
                { id: 'adhd', icon: Target, color: 'text-red-600 bg-red-50/60' },
                { id: 'dyslexia', icon: BookOpen, color: 'text-orange-600 bg-orange-50/60' },
                { id: 'senior', icon: User, color: 'text-purple-600 bg-purple-50/60' }
              ].map((prof) => {
                const nameStr = getDict()[`profile_${prof.id}_name`];
                const descStr = getDict()[`profile_${prof.id}_desc`];
                const IconComp = prof.icon;
                return (
                  <button
                    key={prof.id}
                    onClick={() => setProfile(prof.id)}
                    className={`flex items-start gap-3.5 p-3 rounded-xl border text-left transition-all duration-200 ${
                      profile === prof.id 
                        ? 'border-blue-600 bg-blue-50/50 shadow-sm' 
                        : 'border-slate-100 bg-white hover:bg-slate-50/50'
                    }`}
                  >
                    <div className={`p-2 rounded-lg flex-shrink-0 mt-0.5 ${prof.color}`}>
                      <IconComp className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0 pr-2">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-800 text-xs tracking-tight">{nameStr}</span>
                        {profile === prof.id && <Check className="w-3.5 h-3.5 text-blue-650" />}
                      </div>
                      <p className="text-[10.5px] text-slate-400 mt-0.5 leading-relaxed truncate">{descStr}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              onClick={async () => {
                await setChromeStorage({
                  onboarding_completed: true,
                  preferred_language: language,
                  preferred_profile: profile
                });
                applyProfile(profile);
                setOnboardingCompleted(true);
              }}
              className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white py-3.5 rounded-xl font-semibold text-sm shadow-md transition-all"
            >
              {getDict().onboardSaveStart}
            </button>
          </motion.div>
        )}
      </div>
    );
  }

  const availableToolsList = [
    { id: 'dyslexia', icon: BookOpen, color: 'text-[#2563EB] bg-[#2563EB]/10' },
    { id: 'spacing', icon: AlignJustify, color: 'text-[#2563EB] bg-[#2563EB]/10' },
    { id: 'read-aloud', icon: Volume2, color: 'text-[#2563EB] bg-[#2563EB]/10' },
    { id: 'translate', icon: Languages, color: 'text-[#2563EB] bg-[#2563EB]/10' },
    { id: 'simplify-text', icon: Sparkles, color: 'text-[#EF4444] bg-[#EF4444]/10' },
    { id: 'voice-cmd', icon: Mic, color: 'text-[#2563EB] bg-[#2563EB]/10' },
    { id: 'focus', icon: Target, color: 'text-[#EF4444] bg-[#EF4444]/10' },
    { id: 'contrast', icon: Eye, color: 'text-[#EF4444] bg-[#EF4444]/10' },
    { id: 'highlight', icon: Target, color: 'text-[#10B981] bg-[#10B981]/10' },
    { id: 'ruler', icon: Ruler, color: 'text-[#10B981] bg-[#10B981]/10' },
    { id: 'magnifier', icon: Search, color: 'text-[#10B981] bg-[#10B981]/10' },
    { id: 'large-text', icon: AlignJustify, color: 'text-[#2563EB] bg-[#2563EB]/10' },
    { id: 'summary', icon: Sparkles, color: 'text-[#EF4444] bg-[#EF4444]/10' }
  ];

  const getProfileIcon = (profId) => {
    switch (profId) {
      case 'vision': return Eye;
      case 'adhd': return Target;
      case 'dyslexia': return BookOpen;
      case 'senior': return User;
      default: return Settings;
    }
  };
  
  const ProfileIcon = getProfileIcon(profile);

  return (
    <div className="w-[360px] h-[480px] bg-[#F8FAFC] dark:bg-[#0F172A] flex flex-col justify-between select-none relative overflow-hidden font-sans border border-slate-100 dark:border-slate-900 transition-colors duration-300">
      
      {/* 1. Header */}
      <header className="h-[52px] flex items-center justify-between px-4 bg-gradient-to-r from-[#2563EB] to-[#EF4444] rounded-b-2xl shadow-md relative z-20 overflow-hidden flex-shrink-0">
        <div className="absolute inset-0 bg-white/10 backdrop-blur-[4px] -z-10" />
        <div className="flex items-center gap-2">
          <LogoSymbol />
          <span className="font-bold text-[13px] text-white tracking-tight">
            Inclusive Assistant
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Profile Dropdown */}
          <div className="relative">
            <button 
              className="flex items-center gap-1 px-2 py-0.5 bg-white/15 hover:bg-white/25 border border-white/20 rounded-full text-white text-[10px] font-semibold transition-all"
              onClick={(e) => {
                e.stopPropagation();
                setShowSettings(false);
                setShowAIDrawer(false);
                setShowAbout(false);
                const m = document.getElementById('prof-dropdown');
                if (m) m.classList.toggle('hidden');
              }}
            >
              <ProfileIcon className="w-3 h-3" />
              <span>{getDict()[`profile_${profile}_name`]}</span>
              <ChevronDown className="w-3 h-3 opacity-80" />
            </button>
            
            <div 
              id="prof-dropdown" 
              className="hidden absolute right-0 mt-1.5 w-32 bg-white dark:bg-[#1E293B] border border-slate-100 dark:border-slate-800 rounded-xl shadow-xl z-50 flex flex-col py-1 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {['vision', 'adhd', 'dyslexia', 'senior'].map(pId => {
                const PIcon = getProfileIcon(pId);
                return (
                  <button
                    key={pId}
                    className={`flex items-center gap-2 px-3 py-1.5 text-[10.5px] font-medium text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 ${
                      profile === pId 
                        ? 'text-blue-600 dark:text-blue-400 font-bold bg-blue-50/40 dark:bg-blue-950/20' 
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                    onClick={() => {
                      applyProfile(pId);
                      const m = document.getElementById('prof-dropdown');
                      if (m) m.classList.add('hidden');
                    }}
                  >
                    <PIcon className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{getDict()[`profile_${pId}_name`]}</span>
                    {profile === pId && <Check className="w-3 h-3 ml-auto text-blue-600 dark:text-blue-400" />}
                  </button>
                );
              })}
            </div>
          </div>

          <button 
            className="p-1.5 bg-white/10 hover:bg-white/20 rounded-full text-white transition-all"
            onClick={() => {
              const targetTheme = themeMode === 'light' ? 'dark' : 'light';
              setThemeMode(targetTheme);
              setChromeStorage({ theme_pref: targetTheme });
              updateThemeClasses(targetTheme);
            }}
          >
            {themeMode === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
          </button>

          <button 
            className="p-1.5 bg-white/10 hover:bg-white/20 rounded-full text-white transition-all"
            onClick={() => {
              setShowSettings(true);
              setShowAIDrawer(false);
              setShowAbout(false);
              const m = document.getElementById('prof-dropdown');
              if (m) m.classList.add('hidden');
            }}
          >
            <Settings className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Main Panel Area */}
      <div 
        className="flex-1 flex flex-col overflow-hidden relative"
        onClick={() => {
          const m = document.getElementById('prof-dropdown');
          if (m) m.classList.add('hidden');
        }}
      >
        <AnimatePresence>
          {showToast && (
            <motion.div 
              initial={{ opacity: 0, y: -8, x: "-50%" }}
              animate={{ opacity: 1, y: 0, x: "-50%" }}
              exit={{ opacity: 0, y: -8, x: "-50%" }}
              className="absolute top-2.5 left-1/2 transform -translate-x-1/2 bg-white dark:bg-[#1E293B] border border-slate-100 dark:border-slate-800 rounded-full shadow-md px-3.5 py-1 text-[10px] font-semibold text-slate-700 dark:text-slate-200 z-50 pointer-events-none tracking-tight"
            >
              {toastMessage}
            </motion.div>
          )}
        </AnimatePresence>

        {/* 2. Accessibility Agent Status Card */}
        <div className="mx-3 mt-3 p-3 bg-gradient-to-r from-blue-50/50 to-indigo-50/50 dark:from-slate-800/40 dark:to-slate-800/80 border border-blue-100/40 dark:border-slate-700/50 rounded-xl flex items-center justify-between gap-3 flex-shrink-0 shadow-sm">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="text-sm">🤖</span>
              <span className="font-bold text-xs text-slate-800 dark:text-slate-200 tracking-tight leading-none">
                Accessibility Agent
              </span>
            </div>
            
            <div className="flex items-center gap-1.5 mt-2">
              <span className={`w-1.5 h-1.5 rounded-full ${
                statusBadge === 'Listening' ? 'bg-red-500 animate-ping' : 
                (statusBadge === 'Speaking' ? 'bg-blue-500 animate-pulse' : 
                 (statusBadge === 'Thinking' ? 'bg-amber-500 animate-bounce' : 'bg-green-500'))
              }`} />
              <span className="text-[10px] font-semibold text-slate-550 dark:text-slate-400 uppercase tracking-wider leading-none">
                {statusBadge === 'Listening' ? getDict().statusListening : 
                 (statusBadge === 'Speaking' ? getDict().statusSpeaking : 
                  (statusBadge === 'Thinking' ? getDict().statusThinking : getDict().statusReady))}
              </span>
              {wakeWordEnabled && (
                <span className="text-[9px] text-slate-400 dark:text-slate-500 font-medium leading-none">
                  • Say "Hey Access"
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-col items-center flex-shrink-0">
            <button
              onClick={toggleVoiceListening}
              className={`p-2 rounded-full border transition-all duration-200 ${
                isListening 
                  ? 'bg-red-500 border-red-600 text-white scale-105 shadow-md shadow-red-500/20' 
                  : 'bg-white dark:bg-[#1E293B] border-slate-100 dark:border-slate-850 text-blue-600 hover:bg-slate-50'
              }`}
            >
              <Mic className={`w-4 h-4 ${isListening ? 'animate-pulse' : ''}`} />
            </button>
            <span className="text-[8px] text-slate-400 dark:text-slate-500 mt-1 leading-none font-bold uppercase tracking-wider">
              {isListening ? "Listening" : "Speak"}
            </span>
          </div>
        </div>

        {/* 3. Main Tools Grid (Filtered strictly by Active Profile) */}
        <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2 max-h-[305px] scroll-thin">
          <div className="flex items-center justify-between px-1 border-b border-slate-100 dark:border-slate-850 pb-1 mb-1 flex-shrink-0">
            <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
              {getDict()[`profile_${profile}_name`]} Specific Tools
            </span>
          </div>

          <div className="flex flex-col gap-2 flex-1">
            {availableToolsList
              .filter((tool) => (PROFILE_ACTIVE_TOOLS[profile] || PROFILE_ACTIVE_TOOLS.vision).includes(tool.id))
              .map((tool) => {
                const isActive = toggles[tool.id];
                const info = getToolDisplayNameAndDesc(tool.id, profile, getDict());
                const IconComp = tool.icon;

                return (
                  <div
                    key={tool.id}
                    onClick={() => toggleToolToggle(tool.id)}
                    className={`flex items-center justify-between p-2.5 rounded-xl border cursor-pointer h-[56px] hover:-translate-y-0.5 hover:shadow-sm transition-all duration-150 ${
                      isActive 
                        ? 'bg-white dark:bg-[#1E293B] shadow-sm border-slate-200 dark:border-slate-700'
                        : 'bg-white dark:bg-[#1E293B]/45 hover:bg-white dark:hover:bg-[#1E293B] border-slate-150 dark:border-slate-850'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div 
                        className="p-2 rounded-lg flex-shrink-0 transition-transform duration-150"
                        style={{ 
                          color: TOOL_COLORS[tool.id] || '#2563EB', 
                          backgroundColor: `${TOOL_COLORS[tool.id] || '#2563EB'}15` 
                        }}
                      >
                        <IconComp className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1 text-left">
                        <span className="block text-[13.5px] font-bold tracking-tight truncate leading-tight text-slate-800 dark:text-slate-100">
                          {info.name}
                        </span>
                        <p className="text-[11px] text-slate-400 dark:text-slate-500 truncate leading-tight mt-0.5">
                          {info.desc}
                        </p>
                      </div>
                    </div>

                    <div 
                      className={`w-7 h-4.5 rounded-full p-0.5 transition-colors duration-200 flex items-center flex-shrink-0 ${
                        isActive ? '' : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                      style={{ backgroundColor: isActive ? (TOOL_COLORS[tool.id] || '#2563EB') : undefined }}
                    >
                      <span 
                        className={`w-3.5 h-3.5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                          isActive ? 'translate-x-2.5' : 'translate-x-0'
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
          </div>

          {ttsState !== 'stopped' && <div className="h-14 flex-shrink-0" />}
        </div>

        {/* 4. Floating TTS Player Overlay */}
        <AnimatePresence>
          {ttsState !== 'stopped' && (
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              className="absolute bottom-3 left-3 right-3 bg-white dark:bg-[#1E293B] border border-blue-100 dark:border-slate-800 rounded-xl shadow-lg p-2.5 flex items-center justify-between z-30"
            >
              <div className="flex flex-col min-w-0 max-w-[150px]">
                <span className="text-[8px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest leading-none">
                  {ttsState === 'speaking' ? "Reading Page" : "Reading Paused"}
                </span>
                <span className="text-[9.5px] text-slate-400 dark:text-slate-500 truncate leading-tight mt-1">
                  Segment {ttsProgress.index + 1} of {ttsProgress.total}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button 
                  onClick={() => sendTabMessage('PREV')}
                  className="p-1 text-slate-400 hover:text-blue-600 transition-colors"
                >
                  <SkipBack className="w-3.5 h-3.5" />
                </button>
                <button 
                  onClick={() => {
                    if (ttsState === 'speaking') {
                      if (typeof chrome !== 'undefined' && chrome.runtime) {
                        chrome.runtime.sendMessage({ type: 'PAUSE' }, () => { const err = chrome.runtime.lastError; });
                      } else {
                        setTtsState('paused');
                      }
                    } else {
                      if (typeof chrome !== 'undefined' && chrome.runtime) {
                        chrome.runtime.sendMessage({ type: 'RESUME' }, () => { const err = chrome.runtime.lastError; });
                      } else {
                        setTtsState('speaking');
                      }
                    }
                  }}
                  className="p-1.5 bg-blue-600 text-white rounded-full transition-colors shadow-sm shadow-blue-500/10"
                >
                  {ttsState === 'speaking' ? (
                    <Pause className="w-3 h-3 fill-white text-white" />
                  ) : (
                    <Play className="w-3 h-3 fill-white text-white" />
                  )}
                </button>
                <button 
                  onClick={() => {
                    if (typeof chrome !== 'undefined' && chrome.runtime) {
                      chrome.runtime.sendMessage({ type: 'STOP' }, () => { const err = chrome.runtime.lastError; });
                    } else {
                      setTtsState('stopped');
                    }
                  }}
                  className="p-1 text-slate-400 hover:text-red-500 transition-colors"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                </button>
                <button 
                  onClick={() => sendTabMessage('NEXT')}
                  className="p-1 text-slate-400 hover:text-blue-600 transition-colors"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 5. Compact Footer */}
      <footer className="h-8 border-t border-slate-100 dark:border-slate-900 bg-white dark:bg-[#1E293B]/70 flex items-center justify-between px-4 py-1 relative z-20 text-[9.5px] font-semibold text-slate-400 dark:text-slate-500 select-none flex-shrink-0">
        <button 
          onClick={resetAllSettings}
          className="hover:text-red-500 dark:hover:text-red-400 transition-colors flex items-center gap-1"
        >
          <RotateCcw className="w-2.5 h-2.5" />
          <span>{getDict().resetBtn}</span>
        </button>

        <div className="flex items-center gap-2.5">
          <button 
            onClick={() => {
              setShowAbout(true);
              setShowSettings(false);
              setShowAIDrawer(false);
            }}
            className="hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
          >
            About
          </button>
          <span>•</span>
          <button 
            onClick={() => window.open("https://github.com/nikss0909/Inclusive-Web---Assistant/issues")}
            className="hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
          >
            Feedback
          </button>
        </div>
      </footer>

      {/* Overlay Drawer panels */}
      <AnimatePresence>
        {(showSettings || showAIDrawer || showAbout) && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.35 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setShowSettings(false);
              setShowAIDrawer(false);
              setShowAbout(false);
            }}
            className="absolute inset-0 bg-black z-30"
          />
        )}

        {/* Settings Drawer Panel */}
        {showSettings && (
          <motion.div 
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.2 }}
            className="absolute top-0 right-0 bottom-0 w-64 bg-white dark:bg-[#1E293B] shadow-xl border-l border-slate-100 dark:border-slate-800 z-45 flex flex-col p-4 font-sans select-none"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800 mb-3">
              <span className="font-bold text-xs text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <Settings className="w-3.5 h-3.5 text-blue-600" />
                {getDict().settingsTitle}
              </span>
              <button onClick={() => setShowSettings(false)} className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto pr-0.5 space-y-3.5 text-slate-600 dark:text-slate-300 scroll-thin text-[11px]">
              {/* Language Selection */}
              <div className="space-y-1">
                <label className="font-bold text-[9px] uppercase text-slate-400 tracking-wider">
                  {getDict().labelSettingsLang}
                </label>
                <select 
                  value={language}
                  onChange={(e) => {
                    setLanguage(e.target.value);
                    setChromeStorage({ preferred_language: e.target.value });
                  }}
                  className="w-full p-1.5 border border-slate-150 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-lg outline-none"
                >
                  <option value="English">English</option>
                  <option value="Hindi">हिन्दी (Hindi)</option>
                  <option value="Marathi">मराठी (Marathi)</option>
                </select>
              </div>

              {/* Profile Selection */}
              <div className="space-y-1">
                <label className="font-bold text-[9px] uppercase text-slate-400 tracking-wider">
                  {getDict().labelSettingsProfile}
                </label>
                <select 
                  value={profile}
                  onChange={(e) => applyProfile(e.target.value)}
                  className="w-full p-1.5 border border-slate-150 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-lg outline-none"
                >
                  <option value="vision">Low Vision</option>
                  <option value="adhd">ADHD</option>
                  <option value="dyslexia">Dyslexia</option>
                  <option value="senior">Senior Citizen</option>
                </select>
              </div>

              {/* Voice gender & style */}
              <div className="space-y-1">
                <label className="font-bold text-[9px] uppercase text-slate-400 tracking-wider">
                  Voice Settings
                </label>
                <div className="space-y-2 mt-1">
                  <div className="flex justify-between items-center">
                    <span>Accent</span>
                    <select 
                      value={voiceGender}
                      onChange={(e) => setVoiceGender(e.target.value)}
                      className="p-1 border border-slate-150 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-lg outline-none"
                    >
                      <option value="female">Female (Rachel)</option>
                      <option value="male">Male (Adam)</option>
                    </select>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span>Speed</span>
                    <select 
                      value={voiceSpeed}
                      onChange={(e) => setVoiceSpeed(e.target.value)}
                      className="p-1 border border-slate-150 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-lg outline-none"
                    >
                      <option value="slow">Slow</option>
                      <option value="normal">Normal</option>
                      <option value="fast">Fast</option>
                    </select>
                  </div>

                  <div className="flex justify-between items-center">
                    <span>Style</span>
                    <select 
                      value={voiceStyle}
                      onChange={(e) => setVoiceStyle(e.target.value)}
                      className="p-1 border border-slate-150 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-lg outline-none"
                    >
                      <option value="Friendly">Friendly</option>
                      <option value="Professional">Professional</option>
                      <option value="Calm">Calm</option>
                      <option value="Expressive">Expressive</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Wake Word Switch */}
              <div className="space-y-1 pt-1.5 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">Continuous Wake Word</span>
                  <button
                    onClick={() => setWakeWordEnabled(!wakeWordEnabled)}
                    className={`w-7 h-4 rounded-full p-0.5 transition-colors duration-200 flex items-center ${
                      wakeWordEnabled ? 'bg-blue-600' : 'bg-slate-200 dark:bg-slate-700'
                    }`}
                  >
                    <span className={`w-3 h-3 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                      wakeWordEnabled ? 'translate-x-3' : 'translate-x-0'
                    }`} />
                  </button>
                </div>
                <p className="text-[9px] text-slate-400 dark:text-slate-550 mt-1 leading-normal">
                  Listens for "Hey Access" voice commands when the panel is open.
                </p>
              </div>

              <div className="text-center pt-2 border-t border-slate-100 dark:border-slate-800">
                <button 
                  onClick={resetOnboardingWizard}
                  className="w-full py-2 bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-950/30 text-red-550 rounded-xl font-bold border border-red-200 dark:border-red-900/40 transition-colors"
                >
                  {getDict().resetPreferencesBtn}
                </button>
              </div>
            </div>

            <div className="flex gap-2 border-t border-slate-100 dark:border-slate-800 pt-3 mt-2 flex-shrink-0">
              <button 
                onClick={() => setShowSettings(false)}
                className="flex-1 py-1.5 border border-slate-150 dark:border-slate-800 text-slate-500 rounded-lg font-bold hover:bg-slate-5"
              >
                Cancel
              </button>
              <button 
                onClick={saveAdvancedConfigurations}
                className="flex-1 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold shadow-sm shadow-blue-500/10"
              >
                Save
              </button>
            </div>
          </motion.div>
        )}

        {/* AI Agent Status / Responses Drawer Panel */}
        {showAIDrawer && (
          <motion.div 
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "tween", duration: 0.18 }}
            className="absolute left-0 right-0 bottom-0 h-[225px] bg-white dark:bg-[#1E293B] shadow-2xl border-t border-slate-150 dark:border-slate-800 rounded-t-2xl z-40 flex flex-col p-4 font-sans select-none"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800 flex-shrink-0">
              <span className="font-bold text-xs text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                Accessibility Agent
              </span>
              <button 
                onClick={() => {
                  setShowAIDrawer(false);
                  setAiQuery('');
                  setAiResponse('');
                }}
                className="p-1 text-slate-400 hover:text-slate-650 dark:hover:text-slate-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-2 space-y-2.5 scroll-thin">
              {aiQuery && (
                <div className="bg-slate-50 dark:bg-slate-900/60 p-2.5 rounded-xl border border-slate-100/50 dark:border-slate-800/40">
                  <span className="block font-bold text-[8px] uppercase tracking-wider text-slate-400 mb-0.5">User Query</span>
                  <p className="text-[11px] font-bold text-slate-700 dark:text-slate-200 leading-tight">{aiQuery}</p>
                </div>
              )}

              {aiResponse || aiLoading ? (
                <div className="px-1">
                  <span className="block font-bold text-[8px] uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-0.5">Agent Response</span>
                  {aiLoading ? (
                    <div className="flex items-center gap-1.5 p-1.5">
                      <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
                      <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                      <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                    </div>
                  ) : (
                    <div className="text-[11.5px] text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line break-words max-h-[120px] overflow-y-auto scroll-thin">
                      {aiResponse.startsWith("LANGUAGE_PROMPT|") ? (() => {
                        const [, detectedLang, textToRead] = aiResponse.split('|');
                        return (
                          <div className="space-y-2 mt-1">
                            <p>This website language is <strong>{detectedLang}</strong>. Read it directly or translate first?</p>
                            <div className="flex gap-2">
                              <button 
                                onClick={() => {
                                  if (typeof chrome !== 'undefined' && chrome.runtime) {
                                    chrome.runtime.sendMessage({ type: 'SPEAK_FORCE', text: textToRead, forceLang: detectedLang });
                                  }
                                  setAiResponse("Reading webpage content...");
                                }}
                                className="px-3 py-1 bg-blue-600 text-white rounded-lg font-bold text-[9.5px] shadow-sm shadow-blue-500/10"
                              >
                                Read
                              </button>
                              <button 
                                onClick={() => toggleToolToggle('translate')}
                                className="px-3 py-1 bg-emerald-600 text-white rounded-lg font-bold text-[9.5px] shadow-sm shadow-emerald-500/10"
                              >
                                Translate
                              </button>
                            </div>
                          </div>
                        );
                      })() : (
                        <p>{aiResponse}</p>
                      )}
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          </motion.div>
        )}

        {/* About Dialog Panel */}
        {showAbout && (
          <motion.div 
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            className="absolute left-0 right-0 bottom-0 h-[225px] bg-white dark:bg-[#1E293B] shadow-2xl border-t border-slate-100 dark:border-slate-800 rounded-t-2xl z-40 flex flex-col p-4.5 font-sans select-none"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800 mb-2">
              <span className="font-bold text-xs text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5 text-red-500 animate-pulse" />
                About Inclusive Assistant
              </span>
              <button onClick={() => setShowAbout(false)} className="p-1 text-slate-400 hover:text-slate-650 dark:hover:text-slate-200">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex-1 flex flex-col justify-center items-center text-center px-2">
              <h3 className="font-bold text-[11.5px] text-slate-800 dark:text-slate-100">
                Inclusive Web Assistant v1.0.0
              </h3>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1.5 leading-relaxed max-w-[240px]">
                Built to empower Dyslexia, ADHD, Low Vision, and Senior Citizen users. Designed to make web experiences inclusive and simple.
              </p>
              
              <div className="mt-3 text-[9px] text-slate-300 dark:text-slate-600 uppercase tracking-wider font-bold">
                Google DeepMind pair programming
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
