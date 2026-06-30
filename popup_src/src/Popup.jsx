import React, { useState, useEffect, useRef } from 'react';
import { 
  BookOpen, Eye, User, Palette, Settings, Sun, Moon, 
  Volume2, Languages, Mic, Target, Sparkles, Search, 
  Ruler, Timer, PhoneCall, X, ChevronDown, Check, RotateCcw, 
  Square, Play, Pause, SkipForward, SkipBack, MessageSquare,
  HelpCircle, MessageCircle, Heart, AlignJustify, ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// SVG Icons from original project preserved as Lucide fallbacks or custom renderers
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

// Localization data from legacy popup.js
const LOCALIZATION = {
  English: {
    appTitle: "Accessibility Assistant",
    onboardWelcomeTitle: "Welcome to Accessibility Assistant",
    onboardWelcomeSubtitle: "Let's personalize your browsing experience.",
    onboardContinue: "Continue",
    onboardLangTitle: "Step 1: Select Language",
    onboardNext: "Next",
    onboardProfileTitle: "Step 2: Select Profile",
    onboardSaveStart: "Save & Start",
    
    // Settings Drawer
    settingsTitle: "Settings",
    labelSettingsLang: "Language",
    labelSettingsProfile: "Profile",
    labelSettingsTheme: "Theme",
    themeLight: "Light",
    themeDark: "Dark",
    labelSettingsVoice: "Voice Configurations",
    saveBtn: "Save",
    resetPreferencesBtn: "Reset Assistant Preferences",
    labelSettingsAbout: "About",
    descSettingsAbout: "Accessibility Assistant v1.0.0. Designed for maximum accessibility, with smooth transitions, theme toggling, and clean visual structures.",
    resetBtn: "Reset All",
    
    // AI Companion Drawer
    aiDrawerTitle: "AI Assistant",
    qaUserLabel: "You Asked:",
    qaAssistantLabel: "Assistant Response:",
    chatPlaceholder: "Ask or Speak...",
    drawerChatPlaceholder: "Ask a follow-up...",
    micCaption: "Tap to Talk",
    micListening: "Listening...",
    
    // Quick Actions
    chipReadAloud: "Read Page",
    chipTranslate: "Translate",
    
    // Status Indicator
    statusReady: "Ready",
    statusListening: "Listening",
    statusReading: "Reading",
    statusAnalyzing: "Processing",
    statusTranslating: "Translating",
    
    // Notifications & Toasts
    resetSuccess: "✓ All settings reset successfully",
    toastActivated: "Activated",
    toastEnabled: "Enabled",
    toastDisabled: "Disabled",
    toastAlertTriggered: "✓ Visual Alert Triggered",
    toastFocusCompleted: "✓ Focus Session Completed!",
    timerFocusStarted: "✓ 25 Minute Focus Timer Started",
    timerStopped: "✓ Timer Stopped",
    saved: "Preferences saved!",
    noTab: "Cannot access this webpage.",
    explaining: "Analyzing page content...",
    speaking: "Reading page out loud...",
    guided: "Scanning forms on page...",
    
    // Profile details
    profile_vision_name: "Low Vision",
    profile_vision_desc: "Larger text and better visibility",
    profile_adhd_name: "ADHD",
    profile_adhd_desc: "Reduce distractions while reading",
    profile_dyslexia_name: "Dyslexia",
    profile_dyslexia_desc: "Improve reading comfort",
    profile_senior_name: "Senior Citizen",
    profile_senior_desc: "Simplified tools for easier browsing",
    profile_hearing_name: "Hearing",
    profile_hearing_desc: "Captions and visual alert indicators",
    profile_colorblind_name: "Color Blind",
    profile_colorblind_desc: "High contrast and cursor highlights",
    profile_custom_name: "Custom",
    profile_custom_desc: "Tailor all assistant tools to your needs",
    
    // Tool details
    tool_magnifier_name: "Magnifier",
    tool_magnifier_desc: "Toggle webpage zoom",
    tool_large_text_name: "Text Size",
    tool_large_text_desc: "Bigger page fonts",
    tool_contrast_name: "High Contrast",
    tool_contrast_desc: "Contrast color scheme",
    tool_highlight_name: "Cursor Assist",
    tool_highlight_desc: "Highlight page actions",
    tool_read_aloud_name: "Read Aloud",
    tool_read_aloud_desc: "Listen to page text",
    tool_translate_name: "Translate",
    tool_translate_desc: "Translate page text",
    tool_voice_cmd_name: "Voice Commands",
    tool_voice_cmd_desc: "Activate voice listener",
    tool_focus_name: "Focus Mode",
    tool_focus_desc: "Spotlight block guide",
    tool_simplify_page_name: "Simplify Page",
    tool_simplify_page_desc: "Simple AI explanations",
    tool_ruler_name: "Reading Ruler",
    tool_ruler_desc: "Cursor horizontal guide",
    tool_timer_name: "Reading Timer",
    tool_timer_desc: "Interactive focus blocks",
    tool_dyslexia_name: "Dyslexia Font",
    tool_dyslexia_desc: "Comic Sans readability layout",
    tool_spacing_name: "Line Spacing",
    tool_spacing_desc: "Increase lines spacer",
    tool_simplify_text_name: "Simplify Text",
    tool_simplify_text_desc: "Explain complex terms",
    tool_emergency_name: "Emergency Help",
    tool_emergency_desc: "Call assistance shortcut",
    tool_live_caption_name: "Live Caption",
    tool_live_caption_desc: "Realtime spoken captions",
    tool_speech_text_name: "Speech To Text",
    tool_speech_text_desc: "Voice dictation scribe",
    tool_transcript_name: "Transcript",
    tool_transcript_desc: "Scrape page transcript",
    tool_visual_alerts_name: "Visual Alerts",
    tool_visual_alerts_desc: "Flash tab visual alerts",
    tool_summary_name: "Summary",
    tool_summary_desc: "Summary bullet points"
  },
  Hindi: {
    appTitle: "एक्सेसिबिलिटी असिस्टेंट",
    onboardWelcomeTitle: "एक्सेसिबिलिटी असिस्टेंट में आपका स्वागत है",
    onboardWelcomeSubtitle: "आइए आपके ब्राउज़िंग अनुभव को व्यक्तिगत बनाएं।",
    onboardContinue: "जारी रखें",
    onboardLangTitle: "चरण 1: भाषा चुनें",
    onboardNext: "अगला",
    onboardProfileTitle: "चरण 2: प्रोफ़ाइल चुनें",
    onboardSaveStart: "सहेजें और शुरू करें",
    
    // Settings Drawer
    settingsTitle: "सेटिंग्स",
    labelSettingsLang: "भाषा",
    labelSettingsProfile: "प्रोफ़ाइल",
    labelSettingsTheme: "थीम",
    themeLight: "लाइट",
    themeDark: "डार्क",
    labelSettingsVoice: "आवाज कॉन्फ़िगरेशन",
    saveBtn: "सहेजें",
    resetPreferencesBtn: "सहायक प्राथमिकताएं रीसेट करें",
    labelSettingsAbout: "के बारे में",
    descSettingsAbout: "एक्सेसिबिलिटी असिस्टेंट v1.0.0। सुचारू बदलाव, थीम टॉगलिंग और स्वच्छ दृश्य संरचनाओं के साथ अधिकतम पहुंच के लिए डिज़ाइन किया गया है।",
    resetBtn: "सभी रीसेट करें",
    
    // AI Companion Drawer
    aiDrawerTitle: "एआई सहायक",
    qaUserLabel: "आपने पूछा:",
    qaAssistantLabel: "सहायक प्रतिक्रिया:",
    chatPlaceholder: "पूछें या बोलें...",
    drawerChatPlaceholder: "एक अनुवर्ती प्रश्न...",
    micCaption: "बोलने के लिए टैप करें",
    micListening: "सुन रहा हूँ...",
    
    // Quick Actions
    chipReadAloud: "ज़ोर से पढ़ें",
    chipTranslate: "अनुवाद",
    
    // Status Indicator
    statusReady: "तैयार",
    statusListening: "सुन रहा है",
    statusReading: "पढ़ रहा है",
    statusAnalyzing: "विश्लेषण",
    statusTranslating: "अनुवाद",
    
    // Notifications & Toasts
    resetSuccess: "✓ सभी सेटिंग्स सफलतापूर्वक रीसेट की गईं",
    toastActivated: "सक्रिय किया गया",
    toastEnabled: "सक्षम",
    toastDisabled: "अक्षम",
    toastAlertTriggered: "✓ दृश्य चेतावनी ट्रिगर की गई",
    toastFocusCompleted: "✓ फोकस सत्र पूरा हुआ!",
    timerFocusStarted: "✓ 25 मिनट का फोकस टाइमर शुरू हुआ",
    timerStopped: "✓ टाइमर बंद कर दिया गया",
    saved: "प्राथमिकताएं सहेज ली गईं!",
    noTab: "इस वेबपेज तक पहुंच नहीं है।",
    explaining: "पेज की सामग्री का विश्लेषण...",
    speaking: "पृष्ठ जोर से पढ़ा जा रहा है...",
    guided: "पेज पर फॉर्म की जांच...",
    
    // Profile details
    profile_vision_name: "अल्प दृष्टि",
    profile_vision_desc: "बड़ा पाठ और बेहतर दृश्यता",
    profile_adhd_name: "एडीएचडी",
    profile_adhd_desc: "पढ़ते समय ध्यान भटकाना कम करें",
    profile_dyslexia_name: "डिस्लेक्सिया",
    profile_dyslexia_desc: "पढ़ने में आसानी और आराम",
    profile_senior_name: "वरिष्ठ नागरिक",
    profile_senior_desc: "आसान ब्राउज़िंग के लिए सरल उपकरण",
    profile_hearing_name: "श्रवण दोष",
    profile_hearing_desc: "कैप्शन और दृश्य चेतावनी संकेतक",
    profile_colorblind_name: "वर्णांधता",
    profile_colorblind_desc: "उच्च कंट्रास्ट और हाइलाइट्स",
    profile_custom_name: "कस्टम",
    profile_custom_desc: "अपनी आवश्यकताओं के अनुसार उपकरण अनुकूलित करें",
    
    // Tool details
    tool_magnifier_name: "आवर्धक",
    tool_magnifier_desc: "वेबपेज ज़ूम टॉगल करें",
    tool_large_text_name: "मज़कूर का आकार",
    tool_large_text_desc: "पेज के बड़े फॉन्ट",
    tool_contrast_name: "उच्च कंट्रास्ट",
    tool_contrast_desc: "कंट्रास्ट रंग योजना",
    tool_highlight_name: "कर्सर सहायता",
    tool_highlight_desc: "पेज की क्रियाओं को हाइलाइट करें",
    tool_read_aloud_name: "ज़ोर से पढ़ें",
    tool_read_aloud_desc: "पेज का पाठ सुनें",
    tool_translate_name: "अनुवाद",
    tool_translate_desc: "पेज के पाठ का अनुवाद करें",
    tool_voice_cmd_name: "आवाज आदेश",
    tool_voice_cmd_desc: "आवाज श्रोता सक्रिय करें",
    tool_focus_name: "फोकस मोड",
    tool_focus_desc: "स्पॉटलाइट ब्लॉक गाइड",
    tool_simplify_page_name: "पेज सरल करें",
    tool_simplify_page_desc: "सरल एआई स्पष्टीकरण",
    tool_ruler_name: "रीडिंग रुलर",
    tool_ruler_desc: "कर्सर क्षैतिज गाइड",
    tool_timer_name: "रीडिंग टाइमर",
    tool_timer_desc: "इंटरैक्टिव फोकस ब्लॉक",
    tool_dyslexia_name: "डिस्लेक्सिया फॉन्ट",
    tool_dyslexia_desc: "कॉमिक सैंस पठनीयता लेआउट",
    tool_spacing_name: "लाइन रिक्ति",
    tool_spacing_desc: "लाइनों के बीच का अंतर बढ़ाएं",
    tool_simplify_text_name: "पाठ सरल करें",
    tool_simplify_text_desc: "जटिल शब्दों को समझाएं",
    tool_emergency_name: "आपातकालीन सहायता",
    tool_emergency_desc: "आपातकालीन सहायता कॉल",
    tool_live_caption_name: "लाइव कैप्शन",
    tool_live_caption_desc: "वास्तविक समय बोले गए कैप्शन",
    tool_speech_text_name: "भाषण से पाठ",
    tool_speech_text_desc: "आवाज श्रुतलेखन",
    tool_transcript_name: "प्रतिलिपि",
    tool_transcript_desc: "पेज की प्रतिलिपि निकालें",
    tool_visual_alerts_name: "दृश्य चेतावणी",
    tool_visual_alerts_desc: "दृश्य चेतावनियाँ फ्लैश करें",
    tool_summary_name: "सारांश",
    tool_summary_desc: "संक्षिप्त मुख्य बिंदु"
  },
  Marathi: {
    appTitle: "एक्सेसिबिलिटी असिस्टंट",
    onboardWelcomeTitle: "एक्सेसिबिलिटी असिस्टंटमध्ये आपले स्वागत आहे",
    onboardWelcomeSubtitle: "चला तुमचा ब्राउझिंग अनुभव वैयक्तिकृत करूया.",
    onboardContinue: "पुढे जा",
    onboardLangTitle: "चरण १: भाषा निवडा",
    onboardNext: "पुढील",
    onboardProfileTitle: "चरण २: प्रोफाईल निवडा",
    onboardSaveStart: "जतन करा आणि सुरू करा",
    
    // Settings Drawer
    settingsTitle: "सेटिंग्ज",
    labelSettingsLang: "भाषा",
    labelSettingsProfile: "प्रोफाईल",
    labelSettingsTheme: "थीम",
    themeLight: "लाइट",
    themeDark: "डार्क",
    labelSettingsVoice: "आवाज कॉन्फिगरेशन",
    saveBtn: "जतन करा",
    resetPreferencesBtn: "सहाय्यक पसंती रीसेट करा",
    labelSettingsAbout: "विषयी",
    descSettingsAbout: "एक्सेसिबिलिटी असिस्टंट v1.0.0. सुलभ ट्रान्झिशन, थीम टॉगलिंग आणि स्वच्छ डिझाइनसह जास्तीत जास्त प्रवेशयोग्यतेसाठी डिझाइन केलेले.",
    resetBtn: "सर्व रीसेट करा",
    
    // AI Companion Drawer
    aiDrawerTitle: "एआय सहाय्यक",
    qaUserLabel: "तुम्ही विचारले:",
    qaAssistantLabel: "सहाय्यक प्रतिसाद:",
    chatPlaceholder: "विचारा किंवा बोला...",
    drawerChatPlaceholder: "पुढील प्रश्न विचारा...",
    micCaption: "बोलण्यासाठी स्पर्श करा",
    micListening: "ऐकत आहे...",
    
    // Quick Actions
    chipReadAloud: "मोठ्याने वाचा",
    chipTranslate: "भाषांतर",
    
    // Status Indicator
    statusReady: "तयार",
    statusListening: "ऐकत आहे",
    statusReading: "वाचत आहे",
    statusAnalyzing: "तपासत आहे",
    statusTranslating: "भाषांतर",
    
    // Notifications & Toasts
    resetSuccess: "✓ सर्व सेटिंग्ज यशस्वीरित्या रीसेट केल्या",
    toastActivated: "सुरू केले",
    toastEnabled: "सुरू केले",
    toastDisabled: "बंद केले",
    toastAlertTriggered: "✓ दृश्य चेतावणी सुरू केली",
    toastFocusCompleted: "✓ फोकस सत्र पूर्ण झाले!",
    timerFocusStarted: "✓ २५ मिनिटांचा फोकस टाइमर सुरू झाला",
    timerStopped: "✓ टाइमर थांबवला",
    saved: "पसंती जतन केली!",
    noTab: "या वेबपृष्ठावर प्रवेश करता येत नाही.",
    explaining: "पानावरील माहितीचे विश्लेषण...",
    speaking: "पान मोठ्याने वाचत आहे...",
    guided: "पानावरील फॉर्म तपासत आहे...",
    
    // Profile details
    profile_vision_name: "कमी दृष्टी",
    profile_vision_desc: "मोठा मजकूर आणि उत्तम दृश्यता",
    profile_adhd_name: "एडीएचडी",
    profile_adhd_desc: "वाचताना लक्ष विचलित होणे कमी करा",
    profile_dyslexia_name: "डिस्लेक्सिया",
    profile_dyslexia_desc: "वाचन सुलभता आणि आराम",
    profile_senior_name: "ज्येष्ठ नागरिक",
    profile_senior_desc: "सुलभ ब्राउझिंगसाठी सोपी साधने",
    profile_hearing_name: "ऐकण्यात अडचण",
    profile_hearing_desc: "कॅप्शन आणि दृश्य चेतावणी निर्देशक",
    profile_colorblind_name: "रंगधुंदपणा",
    profile_colorblind_desc: "उच्च काँट्रॅस्ट आणि हायलाइट्स",
    profile_custom_name: "कस्टम",
    profile_custom_desc: "तुमच्या गरजेनुसार साधने सानुकूल करा",
    
    // Tool details
    tool_magnifier_name: "भिंग",
    tool_magnifier_desc: "वेबपेज झूम कमी-जास्त करा",
    tool_large_text_name: "अक्षरांचा आकार",
    tool_large_text_desc: "मोठी अक्षरे",
    tool_contrast_name: "अधिक काँट्रॅस्ट",
    tool_contrast_desc: "काँट्रॅस्ट रंग मांडणी",
    tool_highlight_name: "कर्सर सहाय्य",
    tool_highlight_desc: "पानावरील दुवे ठळक करा",
    tool_read_aloud_name: "मोठ्याने वाचा",
    tool_read_aloud_desc: "पानावरील मजकूर ऐका",
    tool_translate_name: "भाषांतर",
    tool_translate_desc: "पानावरील मजकुराचे भाषांतर करा",
    tool_voice_cmd_name: "आवाज आदेश",
    tool_voice_cmd_desc: "आवाज ऐकणारा सुरू करा",
    tool_focus_name: "फोकस मोड",
    tool_focus_desc: "स्पॉटलाइट मार्गदर्शक",
    tool_simplify_page_name: "पेज सोपे करा",
    tool_simplify_page_desc: "सोपे एआय स्पष्टीकरण",
    tool_ruler_name: "वाचन मोजपट्टी",
    tool_ruler_desc: "कर्सर आडवी पट्टी",
    tool_timer_name: "वाचन वेळ",
    tool_timer_desc: "परस्परसंवादी फोकस ब्लॉक",
    tool_dyslexia_name: "डिस्लेक्सिया फॉन्ट",
    tool_dyslexia_desc: "कॉमिक सॅन्स वाचन मांडणी",
    tool_spacing_name: "ओळींमधील अंतर",
    tool_spacing_desc: "ओळींमधील अंतर वाढवा",
    tool_simplify_text_name: "मजकूर सोपा करा",
    tool_simplify_text_desc: "कठीण शब्दांचे स्पष्टीकरण",
    tool_emergency_name: "आपत्कालीन मदत",
    tool_emergency_desc: "मदत कॉल शॉर्टकट",
    tool_live_caption_name: "लाइव्ह कॅप्शन",
    tool_live_caption_desc: "रिअलटाइम बोललेले कॅप्शन",
    tool_speech_text_name: "आवाजाचे मजकुरात रुपांतर",
    tool_speech_text_desc: "आवाज टायपिंग",
    tool_transcript_name: "उतारा",
    tool_transcript_desc: "पेजचा उतारा काढा",
    tool_visual_alerts_name: "दृश्य चेतावणी",
    tool_visual_alerts_desc: "दृश्य चेतावणी फ्लॅश दाखवा",
    tool_summary_name: "सारांश",
    tool_summary_desc: "संक्षिप्त मुख्य मुद्दे"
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
    console.log(`Mock Message Sent to Tab: ${action}`, data);
    if (callback) callback({ success: true, result: true });
  }
};

// Define highlight map for active profiles
const PROFILE_RELEVANT_TOOLS = {
  vision: ['magnifier', 'large-text', 'contrast', 'highlight', 'read-aloud'],
  adhd: ['focus', 'simplify-text', 'ruler', 'timer', 'read-aloud', 'voice-cmd'],
  dyslexia: ['dyslexia', 'spacing', 'ruler', 'read-aloud', 'simplify-text', 'voice-cmd'],
  senior: ['large-text', 'magnifier', 'contrast', 'highlight', 'read-aloud', 'emergency'],
  colorblind: ['contrast', 'highlight', 'magnifier', 'large-text']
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
  timer: '#10B981',
  emergency: '#EF4444',
  magnifier: '#10B981',
  'large-text': '#2563EB',
};

const PROFILE_ACTIVE_TOOLS = {
  vision: ['magnifier', 'contrast', 'large-text', 'read-aloud'],
  dyslexia: ['dyslexia', 'spacing', 'ruler', 'read-aloud'],
  adhd: ['focus', 'simplify-text', 'ruler', 'read-aloud'],
  senior: ['large-text', 'voice-cmd', 'translate', 'read-aloud'],
  colorblind: ['contrast', 'highlight', 'magnifier', 'large-text']
};

const getToolDisplayNameAndDesc = (toolId, profileId, dict) => {
  if (toolId === 'read-aloud') {
    return { name: "AI Reading", desc: "Listen to natural text readings" };
  }
  if (profileId === 'adhd' && toolId === 'ruler') {
    return { name: "Reading Guide", desc: "Spotlight horizontal reading ruler" };
  }
  if (profileId === 'adhd' && toolId === 'simplify-text') {
    return { name: "Hide Distractions", desc: "Simplify page and block ads" };
  }
  if (profileId === 'dyslexia' && toolId === 'ruler') {
    return { name: "Reading Guide", desc: "Spotlight horizontal reading ruler" };
  }
  if (profileId === 'senior' && toolId === 'voice-cmd') {
    return { name: "Voice Assistant", desc: "Listen & execute spoken controls" };
  }
  if (profileId === 'colorblind' && toolId === 'contrast') {
    return { name: "Color Filters", desc: dict.tool_contrast_desc };
  }
  if (profileId === 'colorblind' && toolId === 'highlight') {
    return { name: "Contrast Adjust", desc: dict.tool_highlight_desc };
  }
  if (profileId === 'colorblind' && toolId === 'large-text') {
    return { name: "Image Description", desc: "Explain images verbally on the page" };
  }
  return {
    name: dict[`tool_${toolId.replace(/-/g, '_')}_name`],
    desc: dict[`tool_${toolId.replace(/-/g, '_')}_desc`]
  };
};

export default function Popup() {
  // Navigation Screens
  const [onboardingCompleted, setOnboardingCompleted] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(1);
  const [language, setLanguage] = useState('English');
  const [profile, setProfile] = useState('vision');
  
  // Extension Toggles states
  const [toggles, setToggles] = useState({
    contrast: false,
    ruler: false,
    focus: false,
    'large-text': false,
    dyslexia: false,
    highlight: false,
    spacing: false,
    magnifier: false, // Zoom 1.5 vs 1.0
    timer: false,
    'voice-cmd': false
  });

  // Timers and listening modes
  const [timerSecondsRemaining, setTimerSecondsRemaining] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [statusBadge, setStatusBadge] = useState('statusReady');

  // TTS audio playback controls state
  const [ttsState, setTtsState] = useState('stopped'); // speaking, paused, stopped
  const [ttsProgress, setTtsProgress] = useState({ index: 0, total: 0 });

  // Overlays / Drawers
  const [showSettings, setShowSettings] = useState(false);
  const [showAIDrawer, setShowAIDrawer] = useState(false);
  const [showAbout, setShowAbout] = useState(false);

  // AI Drawer Q&A states
  const [aiQuery, setAiQuery] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [followUpText, setFollowUpText] = useState('');

  // Configurations
  const [voiceGender, setVoiceGender] = useState('female');
  const [voiceSpeed, setVoiceSpeed] = useState('normal');
  const [voiceStyle, setVoiceStyle] = useState('Friendly');
  const [themeMode, setThemeMode] = useState('light'); // light, dark
  const [wakeWordEnabled, setWakeWordEnabled] = useState(false);

  // Toast Notification alert
  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToast] = useState(false);

  // References
  const timerIntervalRef = useRef(null);

  // Sync details from Storage on mount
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
        timer: false,
        'voice-cmd': false
      });

      if (data.voice_gender) setVoiceGender(data.voice_gender);
      if (data.voice_speed_preset) setVoiceSpeed(data.voice_speed_preset);
      if (data.voice_style) setVoiceStyle(data.voice_style);
      setWakeWordEnabled(!!data.wake_word_enabled);

      // Handle Theme
      const localTheme = data.theme_pref || 'light';
      setThemeMode(localTheme);
      updateThemeClasses(localTheme);

      // Sync active body overrides in popup itself
      updatePopupBodyOverrides({
        state_contrast: !!data.state_contrast,
        state_large_text: !!data.state_large_text,
        state_dyslexia: !!data.state_dyslexia
      });
    });

    // Check TTS Initial active status in background
    if (typeof chrome !== 'undefined' && chrome.runtime) {
      chrome.runtime.sendMessage({ type: 'GET_TTS_STATUS' }, (response) => {
        const err = chrome.runtime.lastError;
        if (response) {
          setTtsState(response.status);
          setTtsProgress({ index: response.index, total: response.total });
        }
      });

      // Listen for broadcasts
      const messageListener = (message) => {
        if (message.type === 'TTS_STATUS') {
          setTtsState(message.status);
          setTtsProgress({ index: message.index, total: message.total });
        } else if (message.type === 'TTS_PROMPT_LANGUAGE') {
          // Language Mismatch Alert
          setShowAIDrawer(true);
          setAiQuery("Read Page Request");
          setAiResponse(`LANGUAGE_PROMPT|${message.detectedLang}|${message.text}`);
        }
      };

      chrome.runtime.onMessage.addListener(messageListener);
      return () => {
        chrome.runtime.onMessage.removeListener(messageListener);
      };
    }
  }, []);

  // Update popup body overrides so disabled users can read the popup itself
  const updatePopupBodyOverrides = (data) => {
    document.body.classList.toggle('iwa-high-contrast-mode', !!data.state_contrast);
    document.body.classList.toggle('iwa-large-text-mode', !!data.state_large_text);
    document.body.classList.toggle('iwa-dyslexia-mode', !!data.state_dyslexia);
  };

  const updateThemeClasses = (theme) => {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    document.body.classList.toggle('light-theme-override', isDark); // Keeps consistency with background JS checks
  };

  // Toast trigger
  const triggerToast = (msg) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 2800);
  };

  // Text-To-Speech background trigger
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

  // Listen for Speech Recognition messages from background service worker
  useEffect(() => {
    if (typeof chrome === 'undefined' || !chrome.runtime) return;

    const voiceMessageListener = (message) => {
      if (message.type === 'VOICE_STATUS') {
        if (message.status === 'listening') {
          setIsListening(true);
          setStatusBadge('statusListening');
          setToggles(prev => ({ ...prev, 'voice-cmd': true }));
        } else if (message.status === 'stopped') {
          setIsListening(false);
          setStatusBadge('statusReady');
          setToggles(prev => ({ ...prev, 'voice-cmd': false }));
        } else if (message.status === 'error') {
          console.warn('Speech Recognition Error in popup:', message.error);
          if (message.error === 'not-allowed') {
            const msg = language === 'Marathi' ? "व्हॉइस कमांड वापरण्यासाठी कृपया मायक्रोफोन परवानगी द्या." : (language === 'Hindi' ? "वॉयस कमांड का उपयोग करने के लिए कृपया माइक्रोफ़ोन अनुमति दें।" : "Please allow microphone access to use Voice Commands.");
            triggerToast("× Microphone Permission Required");
            setAiQuery("Voice Mic Error");
            setAiResponse(msg);
            speakResponse(msg);
          }
          setIsListening(false);
          setStatusBadge('statusReady');
          setToggles(prev => ({ ...prev, 'voice-cmd': false }));
        }
      } else if (message.type === 'VOICE_RESULT') {
        setShowAIDrawer(true);
        setAiQuery(message.text);
        setAiResponse('...');
      } else if (message.type === 'VOICE_RESPONSE') {
        setAiResponse(message.text);
      }
    };

    chrome.runtime.onMessage.addListener(voiceMessageListener);
    return () => {
      chrome.runtime.onMessage.removeListener(voiceMessageListener);
    };
  }, [language]);

  // Synchronize continuous wake word listening configuration with the background script
  useEffect(() => {
    if (typeof chrome === 'undefined' || !chrome.runtime) return;

    if (wakeWordEnabled && onboardingCompleted && !showSettings && !showAbout) {
      let selectedLanguage = 'en-US';
      if (language === 'Marathi') selectedLanguage = 'mr-IN';
      else if (language === 'Hindi') selectedLanguage = 'hi-IN';

      chrome.runtime.sendMessage({
        type: 'START_RECOGNITION',
        lang: selectedLanguage,
        wakeWordEnabled: wakeWordEnabled
      });
    }

    return () => {
      chrome.runtime.sendMessage({
        type: 'STOP_RECOGNITION'
      });
    };
  }, [language, wakeWordEnabled, onboardingCompleted, showSettings, showAbout]);

  const toggleVoiceListening = () => {
    if (typeof chrome === 'undefined' || !chrome.runtime) return;

    if (isListening) {
      chrome.runtime.sendMessage({
        type: 'STOP_RECOGNITION'
      });
    } else {
      let selectedLanguage = 'en-US';
      if (language === 'Marathi') selectedLanguage = 'mr-IN';
      else if (language === 'Hindi') selectedLanguage = 'hi-IN';

      // Pause audio playing before recording
      chrome.runtime.sendMessage({ type: 'STOP' }, () => { const err = chrome.runtime.lastError; });

      chrome.runtime.sendMessage({
        type: 'START_RECOGNITION',
        lang: selectedLanguage,
        wakeWordEnabled: wakeWordEnabled
      });
    }
  };

  // Route Voice Commands (NLU Router matching legacy popup.js)
  const handleSpeechCommand = (spokenText) => {
    const query = spokenText.toLowerCase().trim();
    const dict = LOCALIZATION[language] || LOCALIZATION.English;

    // 1. Reading
    if (query.includes('read page') || query.includes('read text') || query.includes('read this page') || query.includes('read article') ||
        query.includes('वाचून दाखव') || query.includes('वाच') || query.includes('वाचा') || 
        query.includes('पढ़कर सुनाओ') || query.includes('पढ़ो') || query.includes('पढ़ना')) {
      handleReadAloudIntent();
    }
    // 2. Stop/Pause
    else if (query.includes('stop') || query.includes('pause') || query.includes('quiet') || query.includes('shut up') ||
             query.includes('थांब') || query.includes('थांबव') || 
             query.includes('रुको') || query.includes('बंद करो')) {
      if (typeof chrome !== 'undefined' && chrome.runtime) {
        chrome.runtime.sendMessage({ type: 'STOP' }, () => { const err = chrome.runtime.lastError; });
      }
      const stopResponse = language === 'Marathi' ? 'वाचणे थांबवले.' : (language === 'Hindi' ? 'पढ़ना बंद कर दिया।' : 'Reading stopped.');
      setAiResponse(stopResponse);
      speakResponse(stopResponse);
    }
    // 3. Scroll Down
    else if (query.includes('scroll down') || query.includes('go down') || query.includes('down') ||
             query.includes('खाली घे') || query.includes('खाली स्क्रोल') || query.includes('खाली') ||
             query.includes('नीचे करो') || query.includes('नीचे जाओ') || query.includes('नीचे')) {
      sendTabMessage('SCROLL_DOWN');
      setAiResponse("Scrolling down webpage.");
    }
    // 4. Scroll Up
    else if (query.includes('scroll up') || query.includes('go up') || query.includes('up') ||
             query.includes('वर घे') || query.includes('वर स्क्रोल') || query.includes('वर') ||
             query.includes('ऊपर करो') || query.includes('ऊपर जाओ') || query.includes('ऊपर')) {
      sendTabMessage('SCROLL_UP');
      setAiResponse("Scrolling up webpage.");
    }
    // 5. Reading Ruler
    else if (query.includes('ruler') || query.includes('reading ruler') ||
             query.includes('मोजपट्टी') || query.includes('पट्ट्या') || 
             query.includes('रूलर')) {
      toggleToolToggle('ruler');
    }
    // 6. ADHD Focus Spotlight
    else if (query.includes('focus mode') || query.includes('focus') || query.includes('spotlight') ||
             query.includes('लक्ष केंद्रित') || query.includes('फोकस') ||
             query.includes('ध्यान केंद्रित')) {
      toggleToolToggle('focus');
    }
    // 7. High Contrast Colors
    else if (query.includes('contrast') || query.includes('high contrast') || query.includes('color') ||
             query.includes('काँट्रॅस्ट') || query.includes('रंग बदला') ||
             query.includes('कंट्रास्ट') || query.includes('रंग बदलो')) {
      toggleToolToggle('contrast');
    }
    // 8. Text resizing / Font
    else if (query.includes('large text') || query.includes('make text bigger') || query.includes('bigger font') || query.includes('large font') ||
             query.includes('अक्षरे मोठी') || query.includes('मोठी अक्षरे') || 
             query.includes('अक्षर बड़े') || query.includes('फॉन्ट बड़ा')) {
      toggleToolToggle('large-text');
    }
    // 9. Dyslexia Mode styling
    else if (query.includes('dyslexia') || query.includes('dyslexic font') ||
             query.includes('डिस्लेक्सिया')) {
      toggleToolToggle('dyslexia');
    }
    // 10. Form Guidance
    else if (query.includes('form') || query.includes('fill this form') || query.includes('form guide') ||
             query.includes('फॉर्म') || query.includes('फॉर्म कसा भरायचा') ||
             query.includes('यह फॉर्म कैसे')) {
      handleFormHelpIntent();
    }
    // 11. Custom summary command triggers
    else if (query.includes('summary') || query.includes('summarize') || 
             query.includes('सारांश') || query.includes('संक्षेप')) {
      handleGeminiAIQuery(language === 'Marathi' ? "या लेखाचा सारांश मराठीत समजावून सांग" : (language === 'Hindi' ? "इस लेख का सारांश हिंदी में समझाओ" : "Summarize this page in a concise bulleted list of key points"));
    }
    // 13. Go to top
    else if (query.includes('go to top') || query.includes('top') || query.includes('वर जा') || query.includes('ऊपर जाओ')) {
      sendTabMessage('GO_TO_TOP');
      setAiResponse("Scrolling to the top of the page.");
    }
    // 14. Find button
    else if (query.includes('find button') || query.includes('find login') || query.includes('शोध')) {
      let term = "login";
      if (query.includes("button")) {
        term = query.split("button")[1]?.trim() || "login";
      }
      sendTabMessage('FIND_BUTTON', { term }, (res) => {
        if (res && res.success) {
          setAiResponse(`Found and highlighted button matching "${term}".`);
          speakResponse(`Found and highlighted button matching ${term}.`);
        } else {
          setAiResponse(`Could not find any button matching "${term}".`);
          speakResponse(`Could not find any button matching ${term}.`);
        }
      });
    }
    // 15. Click next / Click element
    else if (query.includes('click next') || query.includes('click') || query.includes('क्लिक')) {
      let term = "next";
      if (query.includes("click")) {
        term = query.split("click")[1]?.trim() || "next";
      } else if (query.includes("क्लिक")) {
        term = query.split("क्लिक")[0]?.trim() || "next";
      }
      sendTabMessage('CLICK_ELEMENT', { term }, (res) => {
        if (res && res.success) {
          setAiResponse(`Successfully clicked element matching "${term}".`);
          speakResponse(`Clicked element matching ${term}.`);
        } else {
          setAiResponse(`Could not click element matching "${term}".`);
          speakResponse(`Could not click element matching ${term}.`);
        }
      });
    }
    // 16. Describe Image
    else if (query.includes('describe image') || query.includes('describe this image') || query.includes('चित्र')) {
      sendTabMessage('GET_IMAGES_DESC', {}, (res) => {
        const details = (res && res.success) ? res.result : "No image descriptions found.";
        handleGeminiAIQuery(`Describe the images on this page: ${details}`);
      });
    }
    // 17. Translations
    else if (query.includes('translate to marathi') || query.includes('मराठी अनुवाद')) {
      handleGeminiAIQuery("Translate this page context into Marathi language");
    }
    else if (query.includes('translate to hindi') || query.includes('हिंदी अनुवाद')) {
      handleGeminiAIQuery("Translate this page context into Hindi language");
    }
    else if (query.includes('translate to english') || query.includes('अंग्रेजी अनुवाद')) {
      handleGeminiAIQuery("Translate this page context into English language");
    }
    // 12. Fallback to Gemini AI Context Search
    else {
      handleGeminiAIQuery(spokenText);
    }
  };

  // Toggle Accessibility Card Actions
  const toggleToolToggle = (toolId) => {
    const dict = LOCALIZATION[language] || LOCALIZATION.English;
    const currentState = toggles[toolId];
    const targetState = !currentState;

    if (toolId === 'read-aloud') {
      handleReadAloudIntent();
      return;
    }

    if (toolId === 'voice-cmd') {
      toggleVoiceListening();
      return;
    }

    if (toolId === 'translate') {
      setShowAIDrawer(true);
      const queryStr = language === 'Marathi' ? "या पानाचे मराठीत भाषांतर करा" : (language === 'Hindi' ? "इस पृष्ठ का हिंदी में अनुवाद करें" : "Translate this page into my preferred language");
      setAiQuery(dict.tool_translate_name);
      handleGeminiAIQuery(queryStr);
      return;
    }

    if (toolId === 'simplify-text') {
      setShowAIDrawer(true);
      const queryStr = language === 'Marathi' ? "या लेखाचा सोपा मराठी सारांश दे" : (language === 'Hindi' ? "इस लेख का सरल हिंदी अनुवाद दें" : "Simplify the language of this page to make it extremely easy to read");
      setAiQuery(dict.tool_simplify_text_name);
      handleGeminiAIQuery(queryStr);
      return;
    }

    if (toolId === 'emergency') {
      setShowAIDrawer(true);
      setAiQuery("Emergency Help");
      const helpMsg = language === 'Marathi' ? "आपत्कालीन सहाय्य शॉर्टकट सुरू झाला. मदतीसाठी Ctrl+Shift+E दाबा." : (language === 'Hindi' ? "आपातकालीन सहायता शॉर्टकट सक्रिय। मदद के लिए Ctrl+Shift+E दबाएं।" : "Emergency assistance shortcut activated. Press Ctrl+Shift+E for direct companion guidance.");
      setAiResponse(`${helpMsg}\n\nLocal Hotline Numbers:\n📞 Fire/Medical: 101/102\n📞 General Emergency: 112`);
      speakResponse(helpMsg);
      return;
    }

    if (toolId === 'magnifier') {
      if (typeof chrome !== 'undefined' && chrome.tabs) {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          if (tabs && tabs[0]) {
            chrome.tabs.getZoom(tabs[0].id, (currentZoom) => {
              const targetZoom = currentZoom > 1.1 ? 1.0 : 1.5;
              chrome.tabs.setZoom(tabs[0].id, targetZoom, () => {
                const activeVal = targetZoom > 1.1;
                setToggles(prev => ({ ...prev, magnifier: activeVal }));
                setChromeStorage({ state_zoom: activeVal });
                triggerToast(`✓ Magnifier ${activeVal ? dict.toastEnabled : dict.toastDisabled}`);
                speakResponse(`Magnifier ${activeVal ? 'enabled' : 'disabled'}`);
              });
            });
          }
        });
      } else {
        const activeVal = !toggles.magnifier;
        setToggles(prev => ({ ...prev, magnifier: activeVal }));
        triggerToast(`✓ Magnifier ${activeVal ? dict.toastEnabled : dict.toastDisabled}`);
      }
      return;
    }

    if (toolId === 'timer') {
      if (timerRunning) {
        clearInterval(timerIntervalRef.current);
        setTimerRunning(false);
        setTimerSecondsRemaining(25 * 60);
        setToggles(prev => ({ ...prev, timer: false }));
        triggerToast(dict.timerStopped);
      } else {
        setTimerRunning(true);
        setToggles(prev => ({ ...prev, timer: true }));
        triggerToast(dict.timerFocusStarted);
        
        timerIntervalRef.current = setInterval(() => {
          setTimerSecondsRemaining(prev => {
            if (prev <= 1) {
              clearInterval(timerIntervalRef.current);
              setTimerRunning(false);
              setToggles(prevT => ({ ...prevT, timer: false }));
              speakResponse("Focus session completed. Take a break!");
              triggerToast(dict.toastFocusCompleted);
              return 25 * 60;
            }
            return prev - 1;
          });
        }, 1000);
      }
      return;
    }

    // Standard Styles Toggles (Contrast, Ruler, Focus Spotlight, Large Text, Dyslexia, Highlight, Spacing)
    let actionKey = '';
    let storageKey = '';

    if (toolId === 'contrast') { actionKey = 'TOGGLE_CONTRAST'; storageKey = 'state_contrast'; }
    else if (toolId === 'ruler') { actionKey = 'TOGGLE_RULER'; storageKey = 'state_ruler'; }
    else if (toolId === 'focus') { actionKey = 'TOGGLE_SPOTLIGHT'; storageKey = 'state_focus'; }
    else if (toolId === 'large-text') { actionKey = 'TOGGLE_LARGE_TEXT'; storageKey = 'state_large_text'; }
    else if (toolId === 'dyslexia') { actionKey = 'TOGGLE_DYSLEXIA'; storageKey = 'state_dyslexia'; }
    else if (toolId === 'highlight') { actionKey = 'TOGGLE_HIGHLIGHTS'; storageKey = 'state_highlight'; }
    else if (toolId === 'spacing') { actionKey = 'TOGGLE_SPACING'; storageKey = 'state_spacing'; }

    if (actionKey) {
      sendTabMessage(actionKey, { state: targetState }, async (response) => {
        const finalActive = response && response.success ? response.result : targetState;
        
        setToggles(prev => ({ ...prev, [toolId]: finalActive }));
        await setChromeStorage({ [storageKey]: finalActive });

        // Apply visual settings overlays to the popup itself
        if (toolId === 'contrast' || toolId === 'large-text' || toolId === 'dyslexia') {
          const freshData = {
            state_contrast: toolId === 'contrast' ? finalActive : toggles.contrast,
            state_large_text: toolId === 'large-text' ? finalActive : toggles['large-text'],
            state_dyslexia: toolId === 'dyslexia' ? finalActive : toggles.dyslexia
          };
          updatePopupBodyOverrides(freshData);
        }

        triggerToast(`✓ ${dict[`tool_${toolId.replace(/-/g, '_')}_name`]} ${finalActive ? dict.toastEnabled : dict.toastDisabled}`);
        speakResponse(`${dict[`tool_${toolId.replace(/-/g, '_')}_name`]} ${finalActive ? 'enabled' : 'disabled'}`);
      });
    }
  };

  // Helper Intent: Read Aloud page
  const handleReadAloudIntent = () => {
    const dict = LOCALIZATION[language] || LOCALIZATION.English;
    setStatusBadge('statusReading');
    speakResponse(dict.speaking);

    sendTabMessage('GET_PAGE_TEXT', {}, (response) => {
      if (response && response.success && response.result) {
        if (typeof chrome !== 'undefined' && chrome.runtime) {
          chrome.runtime.sendMessage({ type: 'SPEAK', text: response.result }, (res) => {
            const err = chrome.runtime.lastError;
          });
        }
      } else {
        const failMsg = language === 'Marathi' ? "क्षमस्व, मी या पानाचे मजकूर वाचू शकत नाही." : (language === 'Hindi' ? "क्षमा करें, मैं इस पृष्ठ का पाठ नहीं पढ़ सकता।" : "Sorry, I couldn't extract text from this page.");
        setShowAIDrawer(true);
        setAiQuery("Read Page");
        setAiResponse(failMsg);
        speakResponse(failMsg);
      }
    });
  };

  // Helper Intent: Smart Form guidance
  const handleFormHelpIntent = () => {
    const dict = LOCALIZATION[language] || LOCALIZATION.English;
    setStatusBadge('statusAnalyzing');
    speakResponse(dict.guided);

    sendTabMessage('GET_FORM_DESC', {}, (response) => {
      setStatusBadge('statusReady');
      if (response && response.success && response.result) {
        setShowAIDrawer(true);
        setAiQuery("Form Guidance");
        setAiResponse(response.result);
        speakResponse(response.result);
      } else {
        const failMsg = language === 'Marathi' ? "मला या पानावरील फॉर्मची रचना समजली नाही." : (language === 'Hindi' ? "मुझे इस पृष्ठ के फॉर्म की संरचना समझ नहीं आई।" : "Sorry, I couldn't analyze the forms.");
        setShowAIDrawer(true);
        setAiQuery("Form Guidance");
        setAiResponse(failMsg);
        speakResponse(failMsg);
      }
    });
  };

  // Helper Gemini AI Query
  const handleGeminiAIQuery = (customQuery) => {
    const dict = LOCALIZATION[language] || LOCALIZATION.English;
    setAiLoading(true);
    setStatusBadge('statusAnalyzing');
    speakResponse(dict.explaining);

    sendTabMessage('GET_PAGE_TEXT', {}, (response) => {
      const pageText = response && response.success ? response.result : "No page content available";
      
      if (typeof chrome !== 'undefined' && chrome.runtime) {
        chrome.runtime.sendMessage({
          type: 'GEMINI_CALL',
          prompt: customQuery,
          context: pageText
        }, (apiResponse) => {
          const err = chrome.runtime.lastError;
          setAiLoading(false);
          setStatusBadge('statusReady');
          if (apiResponse && apiResponse.success) {
            setAiResponse(apiResponse.text);
            speakResponse(apiResponse.text);
          } else {
            const errorReply = apiResponse ? apiResponse.text : "An unexpected error occurred.";
            setAiResponse(errorReply);
            speakResponse(errorReply);
          }
        });
      } else {
        // mock reply
        setTimeout(() => {
          setAiLoading(false);
          setStatusBadge('statusReady');
          const mockMsg = "This is a local demonstration of the AI response because the extension is running outside of chrome. API keys are loaded automatically from configuration.";
          setAiResponse(mockMsg);
          speakResponse(mockMsg);
        }, 1500);
      }
    });
  };

  // Quick Action Buttons router
  const executeQuickAction = (action) => {
    if (action === 'read-aloud') {
      handleReadAloudIntent();
    } else if (action === 'translate') {
      setShowAIDrawer(true);
      const queryStr = language === 'Marathi' ? "या पानाचे मराठीत भाषांतर करा" : (language === 'Hindi' ? "इस पृष्ठ का हिंदी में अनुवाद करें" : "Translate this page into my preferred language");
      setAiQuery("Translate Page");
      handleGeminiAIQuery(queryStr);
    } else if (action === 'voice') {
      toggleVoiceListening();
    } else if (action === 'focus') {
      toggleToolToggle('focus');
    } else if (action === 'simplify') {
      setShowAIDrawer(true);
      const queryStr = language === 'Marathi' ? "या लेखाचा सोपा मराठी सारांश दे" : (language === 'Hindi' ? "इस लेख का सरल हिंदी अनुवाद दें" : "Simplify the language of this page to make it extremely easy to read");
      setAiQuery("Simplify Content");
      handleGeminiAIQuery(queryStr);
    } else if (action === 'magnifier') {
      toggleToolToggle('magnifier');
    }
  };

  // Apply profile settings (switches active toggles matching profile defaults)
  const applyProfile = (selectedProfile) => {
    setProfile(selectedProfile);
    setChromeStorage({ preferred_profile: selectedProfile });

    if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs && tabs[0]) {
          chrome.tabs.setZoom(tabs[0].id, 1.0);
        }
      });
    }

    let states = {
      contrast: false,
      ruler: false,
      focus: false,
      'large-text': false,
      dyslexia: false,
      highlight: false,
      spacing: false,
      magnifier: false
    };

    switch (selectedProfile) {
      case 'vision':
        states.contrast = true;
        states['large-text'] = true;
        break;
      case 'dyslexia':
        states.dyslexia = true;
        states.spacing = true;
        break;
      case 'adhd':
        states.focus = true;
        states.ruler = true;
        break;
      case 'senior':
        states['large-text'] = true;
        states.highlight = true;
        states.contrast = true;
        break;
      case 'colorblind':
        states.contrast = true;
        states.highlight = true;
        states.magnifier = true;
        break;
      default:
        break;
    }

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

    // Update React State
    setToggles({
      contrast: states.contrast,
      ruler: states.ruler,
      focus: states.focus,
      'large-text': states['large-text'],
      dyslexia: states.dyslexia,
      highlight: states.highlight,
      spacing: states.spacing,
      magnifier: states.magnifier,
      timer: false,
      'voice-cmd': false
    });

    // Inject to active tab content script
    sendTabMessage('TOGGLE_CONTRAST', { state: states.contrast });
    sendTabMessage('TOGGLE_RULER', { state: states.ruler });
    sendTabMessage('TOGGLE_SPOTLIGHT', { state: states.focus });
    sendTabMessage('TOGGLE_LARGE_TEXT', { state: states['large-text'] });
    sendTabMessage('TOGGLE_DYSLEXIA', { state: states.dyslexia });
    sendTabMessage('TOGGLE_HIGHLIGHTS', { state: states.highlight });
    sendTabMessage('TOGGLE_SPACING', { state: states.spacing });

    // Sync body classes
    updatePopupBodyOverrides({
      state_contrast: states.contrast,
      state_large_text: states['large-text'],
      state_dyslexia: states.dyslexia
    });

    const localizedProfile = LOCALIZATION[language][`profile_${selectedProfile}_name`] || selectedProfile;
    const activeMsg = language === 'Marathi' ? `${localizedProfile} प्रोफाईल सुरू केली.` : (language === 'Hindi' ? `${localizedProfile} प्रोफ़ाइल सक्रिय की गई।` : `${localizedProfile} profile activated.`);
    triggerToast(activeMsg);
    speakResponse(activeMsg);
  };

  // Reset ALL states
  const resetAllSettings = async () => {
    const dict = LOCALIZATION[language] || LOCALIZATION.English;
    
    // Reset browser zoom
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs && tabs[0]) {
          chrome.tabs.setZoom(tabs[0].id, 1.0);
        }
      });
    }

    // Toggle off content script parameters
    sendTabMessage('TOGGLE_CONTRAST', { state: false });
    sendTabMessage('TOGGLE_RULER', { state: false });
    sendTabMessage('TOGGLE_SPOTLIGHT', { state: false });
    sendTabMessage('TOGGLE_LARGE_TEXT', { state: false });
    sendTabMessage('TOGGLE_DYSLEXIA', { state: false });
    sendTabMessage('TOGGLE_HIGHLIGHTS', { state: false });
    sendTabMessage('TOGGLE_SPACING', { state: false });

    // Stop sound Synthesis
    if (typeof chrome !== 'undefined' && chrome.runtime) {
      chrome.runtime.sendMessage({ type: 'STOP' }, () => { const err = chrome.runtime.lastError; });
    }

    // Clear timers
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
    }
    setTimerRunning(false);
    setTimerSecondsRemaining(25 * 60);

    // Write to storage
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
      timer: false,
      'voice-cmd': false
    });

    updatePopupBodyOverrides({
      state_contrast: false,
      state_large_text: false,
      state_dyslexia: false
    });

    triggerToast(dict.resetSuccess);
  };

  // Hard Reset Preferences (Back to Onboarding Wizard)
  const resetOnboardingWizard = async () => {
    if (typeof chrome !== 'undefined' && chrome.runtime) {
      chrome.runtime.sendMessage({ type: 'STOP' }, () => { const err = chrome.runtime.lastError; });
    }
    if (typeof chrome !== 'undefined' && chrome.storage) {
      await chrome.storage.local.clear();
    } else {
      localStorage.clear();
    }

    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    setTimerRunning(false);
    setTimerSecondsRemaining(25 * 60);
    setToggles({
      contrast: false,
      ruler: false,
      focus: false,
      'large-text': false,
      dyslexia: false,
      highlight: false,
      spacing: false,
      magnifier: false,
      timer: false,
      'voice-cmd': false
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

  // Save Settings configuration changes
  const saveAdvancedConfigurations = () => {
    setChromeStorage({
      preferred_language: language,
      preferred_profile: profile,
      voice_gender: voiceGender,
      voice_speed_preset: voiceSpeed,
      voice_style: voiceStyle,
      wake_word_enabled: wakeWordEnabled
    });

    triggerToast("✓ Settings Saved Successfully");
    setShowSettings(false);
  };

  // Localized label lookup
  const getDict = () => LOCALIZATION[language] || LOCALIZATION.English;

  // Render Onboarding Screen (Step wizard)
  if (!onboardingCompleted) {
    return (
      <div className="w-[360px] h-[480px] bg-[#F8FAFC] flex flex-col justify-between p-6 select-none relative overflow-hidden font-sans">
        
        {/* Background Accent glow */}
        <div className="absolute top-0 right-0 w-44 h-44 bg-blue-100 rounded-full blur-3xl opacity-60 -z-10" />
        <div className="absolute bottom-0 left-0 w-44 h-44 bg-red-100 rounded-full blur-3xl opacity-50 -z-10" />

        {/* Step 1: Welcome / Language Selection */}
        {onboardingStep === 1 && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col justify-between"
          >
            <div className="flex-1 flex flex-col justify-center items-center text-center mt-4">
              <LogoSymbol />
              <h1 className="text-xl font-bold font-sans mt-3 text-slate-800 tracking-tight leading-tight">
                Accessibility Assistant
              </h1>
              <p className="text-xs text-slate-500 mt-2 max-w-[240px] leading-relaxed">
                Welcome. Choose your language to personalize your browsing helper.
              </p>

              {/* Language Options cards */}
              <div className="w-full flex flex-col gap-2.5 mt-8 max-w-[280px]">
                {[
                  { id: 'English', label: 'English (US)', flag: '🇬🇧' },
                  { id: 'Hindi', label: 'हिन्दी (Hindi)', flag: '🇮🇳' },
                  { id: 'Marathi', label: 'मराठी (Marathi)', flag: '🇮🇳' }
                ].map((langItem) => (
                  <button
                    key={langItem.id}
                    onClick={() => setLanguage(langItem.id)}
                    className={`flex items-center justify-between p-3.5 rounded-xl border text-sm font-medium transition-all duration-300 ${
                      language === langItem.id 
                        ? 'border-brand-blue bg-blue-50/70 text-brand-blue shadow-sm' 
                        : 'border-slate-100 bg-white text-slate-700 hover:bg-slate-50/50'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span className="text-base leading-none">{langItem.flag}</span>
                      <span>{langItem.label}</span>
                    </span>
                    {language === langItem.id && (
                      <Check className="w-4 h-4 text-brand-blue" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => setOnboardingStep(2)}
              className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white py-3.5 rounded-xl font-semibold text-sm shadow-md shadow-blue-500/20 hover:shadow-blue-500/30 transition-all flex items-center justify-center gap-1.5"
            >
              {getDict().onboardContinue}
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}

        {/* Step 2: Profile Selection */}
        {onboardingStep === 2 && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col justify-between h-full"
          >
            <div className="mb-4">
              <button 
                onClick={() => setOnboardingStep(1)}
                className="text-xs text-slate-400 hover:text-slate-600 flex items-center gap-1 mb-2 font-medium"
              >
                ← Back
              </button>
              <h2 className="text-base font-bold text-slate-800 tracking-tight">
                Choose Accessibility Profile
              </h2>
              <p className="text-xs text-slate-400 mt-0.5 leading-normal">
                This configures the default helper tools. You can customize them later.
              </p>
            </div>

            {/* Profile cards grid */}
            <div className="flex-1 overflow-y-auto pr-0.5 max-h-[250px] flex flex-col gap-2 mb-4 scroll-thin">
              {[
                { id: 'vision', icon: Eye, color: 'text-brand-green bg-green-50/60' },
                { id: 'adhd', icon: Target, color: 'text-brand-red bg-red-50/60' },
                { id: 'dyslexia', icon: BookOpen, color: 'text-brand-orange bg-orange-50/60' },
                { id: 'senior', icon: User, color: 'text-brand-purple bg-purple-50/60' },
                { id: 'colorblind', icon: Palette, color: 'text-brand-cyan bg-cyan-50/60' }
              ].map((prof) => {
                const nameStr = getDict()[`profile_${prof.id}_name`];
                const descStr = getDict()[`profile_${prof.id}_desc`];
                const IconComp = prof.icon;
                return (
                  <button
                    key={prof.id}
                    onClick={() => setProfile(prof.id)}
                    className={`flex items-start gap-3.5 p-3 rounded-xl border text-left transition-all duration-300 ${
                      profile === prof.id 
                        ? 'border-brand-blue bg-blue-50/50 shadow-sm' 
                        : 'border-slate-100 bg-white hover:bg-slate-50/50'
                    }`}
                  >
                    <div className={`p-2.5 rounded-lg flex-shrink-0 mt-0.5 ${prof.color}`}>
                      <IconComp className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0 pr-2">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-855 text-xs tracking-tight">{nameStr}</span>
                        {profile === prof.id && (
                          <Check className="w-3.5 h-3.5 text-brand-blue" />
                        )}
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
              className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white py-3.5 rounded-xl font-semibold text-sm shadow-md shadow-blue-500/20 hover:shadow-blue-500/30 transition-all"
            >
              {getDict().onboardSaveStart}
            </button>
          </motion.div>
        )}
      </div>
    );
  }

  // Helper lists of tools configurations
  const availableToolsList = [
    { id: 'dyslexia', icon: BookOpen, color: 'text-[#2563EB] bg-[#2563EB]/10 dark:bg-[#2563EB]/20' },
    { id: 'spacing', icon: AlignJustify, color: 'text-[#2563EB] bg-[#2563EB]/10 dark:bg-[#2563EB]/20' },
    { id: 'read-aloud', icon: Volume2, color: 'text-[#2563EB] bg-[#2563EB]/10 dark:bg-[#2563EB]/20' },
    { id: 'translate', icon: Languages, color: 'text-[#2563EB] bg-[#2563EB]/10 dark:bg-[#2563EB]/20' },
    { id: 'simplify-text', icon: Sparkles, color: 'text-[#EF4444] bg-[#EF4444]/10 dark:bg-[#EF4444]/20' },
    { id: 'voice-cmd', icon: Mic, color: 'text-[#2563EB] bg-[#2563EB]/10 dark:bg-[#2563EB]/20' },
    { id: 'focus', icon: Target, color: 'text-[#EF4444] bg-[#EF4444]/10 dark:bg-[#EF4444]/20' },
    { id: 'contrast', icon: Eye, color: 'text-[#EF4444] bg-[#EF4444]/10 dark:bg-[#EF4444]/20' },
    { id: 'highlight', icon: User, color: 'text-[#10B981] bg-[#10B981]/10 dark:bg-[#10B981]/20' },
    { id: 'ruler', icon: Ruler, color: 'text-[#10B981] bg-[#10B981]/10 dark:bg-[#10B981]/20' },
    { id: 'timer', icon: Timer, color: 'text-[#10B981] bg-[#10B981]/10 dark:bg-[#10B981]/20' },
    { id: 'emergency', icon: PhoneCall, color: 'text-[#EF4444] bg-[#EF4444]/10 dark:bg-[#EF4444]/20' },
    { id: 'magnifier', icon: Search, color: 'text-[#10B981] bg-[#10B981]/10 dark:bg-[#10B981]/20' },
    { id: 'large-text', icon: RotateCcw, color: 'text-[#2563EB] bg-[#2563EB]/10 dark:bg-[#2563EB]/20' },
  ];

  // Lookup profile name icon
  const getProfileIcon = (profId) => {
    switch (profId) {
      case 'vision': return Eye;
      case 'adhd': return Target;
      case 'dyslexia': return BookOpen;
      case 'senior': return User;
      case 'colorblind': return Palette;
      default: return Settings;
    }
  };
  
  const ProfileIcon = getProfileIcon(profile);

  return (
    <div className="w-[360px] h-[480px] bg-[#F8FAFC] dark:bg-[#0F172A] flex flex-col justify-between select-none relative overflow-hidden font-sans border border-slate-100 dark:border-slate-900 transition-colors duration-300">
      
      {/* 1. Header (Sticky) */}
      <header className="h-[55px] flex items-center justify-between px-4 bg-gradient-to-r from-[#2563EB] to-[#DC2626] rounded-b-2xl shadow-lg relative z-20 overflow-hidden">
        {/* Glassmorphism gradient effect */}
        <div className="absolute inset-0 bg-white/10 backdrop-blur-[6px] -z-10" />

        {/* Logo and title */}
        <div className="flex items-center gap-2">
          <LogoSymbol />
          <span className="font-bold text-[13px] text-white font-sans tracking-tight">
            Accessibility Assistant
          </span>
        </div>

        {/* Header Actions */}
        <div className="flex items-center gap-2">
          {/* Profile Dropdown */}
          <div className="relative group">
            <button 
              className="flex items-center gap-1.5 px-2.5 py-1 bg-white/15 hover:bg-white/25 border border-white/20 rounded-full text-white text-[10.5px] font-semibold transition-all"
              onClick={(e) => {
                e.stopPropagation();
                setShowSettings(false);
                setShowAIDrawer(false);
                setShowAbout(false);
                // Toggle active menu dropdown
                const m = document.getElementById('prof-dropdown');
                if (m) m.classList.toggle('hidden');
              }}
            >
              <ProfileIcon className="w-3.5 h-3.5" />
              <span>{getDict()[`profile_${profile}_name`]}</span>
              <ChevronDown className="w-3 h-3 opacity-80" />
            </button>
            
            {/* Dropdown Options menu */}
            <div 
              id="prof-dropdown" 
              className="hidden absolute right-0 mt-1.5 w-36 bg-white dark:bg-[#1E293B] border border-slate-100 dark:border-slate-800 rounded-xl shadow-xl z-50 flex flex-col py-1 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {['vision', 'adhd', 'dyslexia', 'senior', 'colorblind'].map(pId => {
                const PIcon = getProfileIcon(pId);
                return (
                  <button
                    key={pId}
                    className={`flex items-center gap-2 px-3 py-1.5 text-[11px] font-medium text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 ${
                      profile === pId 
                        ? 'text-brand-blue dark:text-blue-400 font-bold bg-blue-50/40 dark:bg-blue-950/20' 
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
                    {profile === pId && (
                      <Check className="w-3 h-3 ml-auto text-brand-blue dark:text-blue-400" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Theme Toggle */}
          <button 
            className="p-1.5 bg-white/10 hover:bg-white/20 rounded-full text-white transition-all"
            onClick={() => {
              const targetTheme = themeMode === 'light' ? 'dark' : 'light';
              setThemeMode(targetTheme);
              setChromeStorage({ theme_pref: targetTheme });
              updateThemeClasses(targetTheme);
            }}
          >
            {themeMode === 'light' ? (
              <Moon className="w-3.5 h-3.5" />
            ) : (
              <Sun className="w-3.5 h-3.5" />
            )}
          </button>

          {/* Settings trigger */}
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

      {/* Close profiles menu on tap elsewhere */}
      <div 
        className="flex-1 flex flex-col overflow-hidden relative"
        onClick={() => {
          const m = document.getElementById('prof-dropdown');
          if (m) m.classList.add('hidden');
        }}
      >
        {/* Toast Notification alert */}
        <AnimatePresence>
          {showToast && (
            <motion.div 
              initial={{ opacity: 0, y: -10, x: "-50%" }}
              animate={{ opacity: 1, y: 0, x: "-50%" }}
              exit={{ opacity: 0, y: -10, x: "-50%" }}
              className="absolute top-3.5 left-1/2 transform -translate-x-1/2 bg-white dark:bg-[#1E293B] border border-slate-100 dark:border-slate-800 rounded-full shadow-lg px-4 py-1.5 text-[10.5px] font-semibold text-slate-700 dark:text-slate-200 z-50 pointer-events-none tracking-tight"
            >
              {toastMessage}
            </motion.div>
          )}
        </AnimatePresence>

        {/* AI Agent Hero Panel */}
        <div className="mx-3 mt-3 p-3 bg-gradient-to-r from-blue-55/70 to-indigo-50/70 dark:from-slate-800/40 dark:to-slate-800/80 border border-blue-100/40 dark:border-slate-700/50 rounded-2xl flex items-center justify-between gap-3 flex-shrink-0 shadow-sm">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="text-base">🤖</span>
              <span className="font-bold text-xs text-slate-800 dark:text-slate-200 tracking-tight leading-tight">
                Accessibility Agent
              </span>
            </div>
            
            <div className="flex items-center gap-1.5 mt-1.5">
              <span className={`w-1.5 h-1.5 rounded-full ${
                statusBadge === 'statusListening' ? 'bg-red-500 animate-ping' : 
                (statusBadge === 'statusReading' ? 'bg-blue-500 animate-pulse' : 'bg-green-500')
              }`} />
              <span className="text-[10px] font-semibold text-slate-550 dark:text-slate-400">
                {statusBadge === 'statusListening' ? "Listening" : 
                 (statusBadge === 'statusReading' ? "Reading Aloud" : 
                  (statusBadge === 'statusAnalyzing' ? "Processing..." : "Ready"))}
              </span>
              {wakeWordEnabled && (
                <span className="text-[9.5px] text-slate-400 dark:text-slate-500 font-medium">
                  • Say "Hey Access"
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-col items-center flex-shrink-0">
            <button
              onClick={toggleVoiceListening}
              className={`p-2 rounded-full border transition-all duration-300 ${
                isListening 
                  ? 'bg-red-500 border-red-600 text-white scale-110 shadow-lg shadow-red-500/20' 
                  : 'bg-white dark:bg-[#1E293B] border-slate-100 dark:border-slate-800 text-brand-blue hover:bg-slate-50'
              }`}
              title="Tap to Speak"
            >
              <Mic className={`w-4 h-4 ${isListening ? 'animate-pulse' : ''}`} />
            </button>
            <span className="text-[8.5px] text-slate-400 dark:text-slate-500 mt-1 leading-none font-medium">
              {isListening ? "Listening..." : "Tap to Speak"}
            </span>
          </div>
        </div>

        {/* 3. Main Tools List (Scrollable) */}
        <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2 max-h-[310px] scroll-thin relative">
          
          {/* Section Header */}
          <div className="flex items-center justify-between px-1 border-b border-slate-100 dark:border-slate-850 pb-1.5 mb-1 flex-shrink-0">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Accessibility Tools</span>
          </div>

          <div className="flex flex-col gap-2 flex-1">
            {availableToolsList
              .filter((tool) => (PROFILE_ACTIVE_TOOLS[profile] || PROFILE_ACTIVE_TOOLS.vision).includes(tool.id))
              .map((tool) => {
                const isActive = toggles[tool.id];
                const info = getToolDisplayNameAndDesc(tool.id, profile, getDict());
                const nameStr = info.name;
                let descStr = info.desc;
                
                if (tool.id === 'timer' && timerRunning) {
                  const mins = Math.floor(timerSecondsRemaining / 60);
                  const secs = timerSecondsRemaining % 60;
                  descStr = `Time remaining: ${mins}:${secs < 10 ? '0' : ''}${secs}`;
                }

                const IconComp = tool.icon;

                return (
                  <div
                    key={tool.id}
                    onClick={() => toggleToolToggle(tool.id)}
                    className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer h-[64px] hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 ${
                      isActive 
                        ? 'bg-white dark:bg-[#1E293B] shadow-sm border-slate-200 dark:border-slate-700'
                        : 'bg-white dark:bg-[#1E293B]/40 hover:bg-white dark:hover:bg-[#1E293B] border-slate-150 dark:border-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      <div className={`p-2.5 rounded-lg flex-shrink-0 ${tool.color} ${isActive ? 'scale-105' : ''} transition-transform`}>
                        <IconComp className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1 text-left">
                        <span className="block text-[16px] font-semibold tracking-tight truncate leading-tight text-slate-800 dark:text-slate-100">
                          {nameStr}
                        </span>
                        <p className="text-[12px] text-slate-400 dark:text-slate-500 truncate leading-tight mt-0.5">{descStr}</p>
                      </div>
                    </div>

                    {/* Modern Switch toggle control */}
                    <div 
                      className={`w-8 h-4.5 rounded-full p-0.5 transition-colors duration-200 flex items-center flex-shrink-0 ${
                        isActive ? '' : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                      style={{ backgroundColor: isActive ? (TOOL_COLORS[tool.id] || '#2563EB') : undefined }}
                    >
                      <span 
                        className={`w-3.5 h-3.5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                          isActive ? 'translate-x-3.5' : 'translate-x-0'
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
          </div>

          {/* Spacer for bottom player overlay space */}
          {ttsState !== 'stopped' && <div className="h-16 flex-shrink-0" />}

        </div>

        {/* 4. Floating TTS Player Controls overlay */}
        <AnimatePresence>
          {ttsState !== 'stopped' && (
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 30 }}
              className="absolute bottom-11 left-3 right-3 bg-white dark:bg-[#1E293B] border border-brand-blue/30 dark:border-brand-blue/40 rounded-2xl shadow-xl p-2.5 flex items-center justify-between z-30"
            >
              <div className="flex flex-col min-w-0 max-w-[160px]">
                <span className="text-[9px] font-bold text-brand-blue dark:text-blue-400 uppercase tracking-wider">
                  {ttsState === 'speaking' ? "Reading Page..." : "Reading Paused"}
                </span>
                <span className="text-[9.5px] text-slate-400 dark:text-slate-500 truncate leading-tight mt-0.5">
                  Sentence {ttsProgress.index + 1} of {ttsProgress.total}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button 
                  onClick={() => sendTabMessage('PREV')}
                  className="p-1.5 text-slate-400 hover:text-brand-blue rounded-full transition-colors"
                  title="Previous Sentence"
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
                  className="p-2 bg-brand-blue text-white rounded-full transition-colors shadow-sm shadow-blue-500/10"
                  title="Play/Pause"
                >
                  {ttsState === 'speaking' ? (
                    <Pause className="w-3.5 h-3.5 fill-white text-white" />
                  ) : (
                    <Play className="w-3.5 h-3.5 fill-white text-white" />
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
                  className="p-1.5 text-slate-400 hover:text-red-500 rounded-full transition-colors"
                  title="Stop"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                </button>
                <button 
                  onClick={() => sendTabMessage('NEXT')}
                  className="p-1.5 text-slate-400 hover:text-brand-blue rounded-full transition-colors"
                  title="Next Sentence"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>

      {/* 5. Sticky Bottom Footer buttons */}
      <footer className="h-9 border-t border-slate-100 dark:border-slate-900 bg-white dark:bg-[#1E293B]/70 flex items-center justify-between px-4 py-1 relative z-20 text-[10px] font-semibold text-slate-400 dark:text-slate-500 select-none flex-shrink-0">
        <button 
          onClick={resetAllSettings}
          className="hover:text-red-500 dark:hover:text-red-400 transition-colors flex items-center gap-1"
        >
          <RotateCcw className="w-3 h-3" />
          <span>{getDict().resetBtn}</span>
        </button>

        <div className="flex items-center gap-3">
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
            onClick={() => {
              window.open("https://github.com/nikss0909/Inclusive-Web---Assistant/issues");
            }}
            className="hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
          >
            Feedback
          </button>
        </div>
      </footer>

      {/* Drawers Panels section */}
      <AnimatePresence>
        
        {/* Drawers Backdrop Overlay */}
        {(showSettings || showAIDrawer || showAbout) && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.3 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setShowSettings(false);
              setShowAIDrawer(false);
              setShowAbout(false);
            }}
            className="absolute inset-0 bg-black z-30"
          />
        )}

        {/* Setting Drawer Pane (Slide-in right) */}
        {showSettings && (
          <motion.div 
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.25 }}
            className="absolute top-0 right-0 bottom-0 w-72 bg-white dark:bg-[#1E293B] shadow-2xl border-l border-slate-100 dark:border-slate-800 z-40 flex flex-col p-4 font-sans select-none"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-3">
              <span className="font-bold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <Settings className="w-4 h-4 text-brand-blue" />
                {getDict().settingsTitle}
              </span>
              <button 
                onClick={() => setShowSettings(false)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable inputs wrapper */}
            <div className="flex-1 overflow-y-auto pr-0.5 space-y-4 text-slate-600 dark:text-slate-300 scroll-thin text-xs">
              
              {/* Language Selection */}
              <div className="space-y-1">
                <label className="font-bold text-[10px] uppercase text-slate-400 tracking-wider">
                  {getDict().labelSettingsLang}
                </label>
                <select 
                  value={language}
                  onChange={(e) => {
                    setLanguage(e.target.value);
                    setChromeStorage({ preferred_language: e.target.value });
                  }}
                  className="w-full p-2 border border-slate-150 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl focus:ring-1 focus:ring-brand-blue outline-none"
                >
                  <option value="English">English</option>
                  <option value="Hindi">हिन्दी (Hindi)</option>
                  <option value="Marathi">मराठी (Marathi)</option>
                </select>
              </div>

              {/* Profile Selection */}
              <div className="space-y-1">
                <label className="font-bold text-[10px] uppercase text-slate-400 tracking-wider">
                  {getDict().labelSettingsProfile}
                </label>
                <select 
                  value={profile}
                  onChange={(e) => applyProfile(e.target.value)}
                  className="w-full p-2 border border-slate-150 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl focus:ring-1 focus:ring-brand-blue outline-none"
                >
                  <option value="vision">Low Vision</option>
                  <option value="adhd">ADHD</option>
                  <option value="dyslexia">Dyslexia</option>
                  <option value="senior">Senior Citizen</option>
                  <option value="colorblind">Color Blind</option>
                </select>
              </div>

              {/* Voice Gender Selection */}
              <div className="space-y-1">
                <label className="font-bold text-[10px] uppercase text-slate-400 tracking-wider">
                  Voice Configuration
                </label>
                <div className="space-y-2 mt-1">
                  <div className="flex justify-between items-center">
                    <span>Gender Accent</span>
                    <select 
                      value={voiceGender}
                      onChange={(e) => setVoiceGender(e.target.value)}
                      className="p-1 border border-slate-150 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-lg outline-none"
                    >
                      <option value="female">Female (Rachel)</option>
                      <option value="male">Male (Adam)</option>
                    </select>
                  </div>
                  
                  {/* Voice Speed */}
                  <div className="flex justify-between items-center">
                    <span>Speaking Speed</span>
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

                  {/* Voice Style */}
                  <div className="flex justify-between items-center">
                    <span>Style Style</span>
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

              {/* Wake Word Option */}
              <div className="space-y-1 pt-1.5 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">Continuous Wake Word</span>
                  <button
                    onClick={() => {
                      const val = !wakeWordEnabled;
                      setWakeWordEnabled(val);
                    }}
                    className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 flex items-center ${
                      wakeWordEnabled ? 'bg-brand-blue' : 'bg-slate-200 dark:bg-slate-700'
                    }`}
                  >
                    <span 
                      className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-205 ${
                        wakeWordEnabled ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
                <p className="text-[10px] text-slate-400 dark:text-slate-550 mt-1 leading-normal">
                  Continuously listen for "Hey Access" voice commands when popup is open.
                </p>
              </div>

              {/* Reset onboarding wizard */}
              <div className="text-center pt-2 border-t border-slate-100 dark:border-slate-800 mt-2">
                <button 
                  onClick={resetOnboardingWizard}
                  className="w-full py-2 bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-950/30 text-red-500 rounded-xl font-semibold text-xs border border-red-200 dark:border-red-900/40 transition-colors"
                >
                  {getDict().resetPreferencesBtn}
                </button>
              </div>

            </div>

            {/* Sticky Action buttons settings */}
            <div className="flex gap-2 border-t border-slate-100 dark:border-slate-800 pt-3 mt-3 flex-shrink-0">
              <button 
                onClick={() => setShowSettings(false)}
                className="flex-1 py-2 border border-slate-150 dark:border-slate-800 text-slate-500 rounded-xl font-semibold text-xs hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={saveAdvancedConfigurations}
                className="flex-1 py-2 bg-brand-blue hover:bg-blue-600 text-white rounded-xl font-semibold text-xs transition-colors shadow-sm shadow-blue-500/10"
              >
                Save Preferences
              </button>
            </div>
          </motion.div>
        )}

        {/* AI Assistant Drawer Pane (Slide-up bottom) */}
        {showAIDrawer && (
          <motion.div 
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "tween", duration: 0.23 }}
            className="absolute left-0 right-0 bottom-0 h-[265px] bg-white dark:bg-[#1E293B] shadow-2xl border-t border-slate-100 dark:border-slate-800 rounded-t-3xl z-40 flex flex-col p-4 font-sans select-none"
          >
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800 flex-shrink-0">
              <span className="font-bold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-brand-green" />
                {getDict().aiDrawerTitle}
              </span>
              <button 
                onClick={() => {
                  setShowAIDrawer(false);
                  setAiQuery('');
                  setAiResponse('');
                }}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Q&A Dashboard overlay */}
            <div className="flex-1 overflow-y-auto py-3 space-y-3.5 scroll-thin">
              {/* User Query */}
              {aiQuery && (
                <div className="bg-slate-50 dark:bg-slate-900/60 p-3 rounded-2xl border border-slate-100/50 dark:border-slate-800/40">
                  <span className="block font-bold text-[8.5px] uppercase tracking-wider text-slate-400 mb-1">
                    {getDict().qaUserLabel}
                  </span>
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 leading-tight">
                    {aiQuery}
                  </p>
                </div>
              )}

              {/* AI Response */}
              {aiResponse && (
                <div className="px-1">
                  <span className="block font-bold text-[8.5px] uppercase tracking-wider text-brand-green mb-1">
                    {getDict().qaAssistantLabel}
                  </span>
                  
                  {aiLoading ? (
                    <div className="flex items-center gap-1.5 p-2">
                      <span className="w-2 h-2 bg-brand-green rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
                      <span className="w-2 h-2 bg-brand-green rounded-full animate-bounce" style={{ animationDelay: '0.15s' }} />
                      <span className="w-2 h-2 bg-brand-green rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
                    </div>
                  ) : (
                    <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed space-y-2 whitespace-pre-line break-words max-h-[170px] overflow-y-auto scroll-thin">
                      {aiResponse.startsWith("LANGUAGE_PROMPT|") ? (() => {
                        const [, detectedLang, textToRead] = aiResponse.split('|');
                        return (
                          <div className="space-y-3 mt-1.5">
                            <p>This page is in <strong>{detectedLang}</strong>. Would you like me to read it in {detectedLang} or translate it first?</p>
                            <div className="flex gap-2">
                              <button 
                                onClick={() => {
                                  if (typeof chrome !== 'undefined' && chrome.runtime) {
                                    chrome.runtime.sendMessage({ type: 'SPEAK_FORCE', text: textToRead, forceLang: detectedLang });
                                  }
                                  setAiResponse("Starting playback in native language...");
                                }}
                                className="px-3.5 py-1.5 bg-brand-blue text-white rounded-xl font-bold text-[10px] shadow-sm shadow-blue-500/15"
                              >
                                Read in {detectedLang}
                              </button>
                              <button 
                                onClick={() => {
                                  executeQuickAction('translate');
                                }}
                                className="px-3.5 py-1.5 bg-brand-green text-white rounded-xl font-bold text-[10px] shadow-sm shadow-green-500/15"
                              >
                                Translate First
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
              )}
            </div>
          </motion.div>
        )}

        {/* About Dialog Pane (Slide-up bottom) */}
        {showAbout && (
          <motion.div 
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            className="absolute left-0 right-0 bottom-0 h-[280px] bg-white dark:bg-[#1E293B] shadow-2xl border-t border-slate-100 dark:border-slate-800 rounded-t-3xl z-40 flex flex-col p-5 font-sans select-none"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-3">
              <span className="font-bold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <Heart className="w-4 h-4 text-brand-red animate-pulse" />
                About Accessibility Assistant
              </span>
              <button 
                onClick={() => setShowAbout(false)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 flex flex-col justify-center items-center text-center px-2">
              <h3 className="font-bold text-xs text-slate-800 dark:text-slate-100">
                Accessibility Assistant Companion v1.0.0
              </h3>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-2 leading-relaxed max-w-[260px]">
                Built specifically to empower Dyslexia, ADHD, Low Vision, Senior Citizens, and Color Blind users. Designed to make web experiences inclusive and simple.
              </p>
              
              <div className="mt-4 text-[9.5px] text-slate-300 dark:text-slate-600 uppercase tracking-widest font-bold">
                Google DeepMind • Advanced Agentic Coding
              </div>
            </div>
          </motion.div>
        )}

      </AnimatePresence>

    </div>
  );
}
