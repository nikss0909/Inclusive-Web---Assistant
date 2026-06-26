# Inclusive Web Assistant
### An AI-Powered Accessibility Companion Chrome Extension

The **Inclusive Web Assistant** is a friendly, conversational companion that lives inside your Chrome browser. Built specifically for users with disabilities (such as Blindness, Low Vision, Dyslexia, ADHD, Motor disabilities, Senior citizens, and Cognitive challenges), it replaces complex accessibility menus with a simple, voice-first human interface.

---

## 🌟 Key Features

1. **Voice-First Experience**: Tap the large microphone button and speak naturally. The assistant understands intent in English, Hindi, and Marathi.
2. **Persistent Text-To-Speech**: Read pages, headings, or summaries aloud. The reading continues even if you close the extension popup.
3. **Smart Form Assistant**: Voice guidance that analyzes forms on the fly, explaining what fields are present, which are required, and how to fill them.
4. **ADHD Focus Mode (Spotlight)**: Dims the webpage content and highlights only the paragraph, image, or link directly under your mouse.
5. **Dyslexia Friendly Layout**: Instantly adjust font face, line-height, letter-spacing, and word-spacing for easier reading.
6. **Reading Ruler**: Injects a horizontal semi-transparent yellow guideline that moves with your cursor to keep you centered.
7. **Low Vision Scaling & Contrast**: Enlarges page typography, highlights interactive buttons/links, and toggles a slate-and-gold high contrast mode.
8. **Optional Gemini AI Engine**: Add your own Gemini API Key to get deep semantic summarizations, custom Q&A on the page contents, and live explanations.

---

## 🛠 Installation Instructions

1. Open your Google Chrome browser.
2. In the URL bar, go to: `chrome://extensions/`.
3. In the top-right corner of the Extensions page, turn **ON** the **Developer mode** toggle.
4. Click the **Load unpacked** button in the top-left corner.
5. In the file explorer dialog, select the following directory:
   `C:\Users\Nikhil Patil\.gemini\antigravity\scratch\inclusive-web-assistant`
6. Click **Select Folder**. The **Inclusive Web Assistant** icon will now appear in your extension list!

---

## 🚀 Getting Started (First-Time Experience)

When you open the extension for the first time by clicking the icon:
1. **Choose Language**: Select English, Marathi (मराठी), or Hindi (हिन्दी).
2. **Choose Needs**: Select support types (Vision Support, Reading Support, Focus Support, Motor Support, Audio Support, Senior Friendly).
3. **Save Preferences**: The assistant saves your choice and greets you vocally in your preferred language!

---

## 🗣 Conversational Command Examples

You can click the **Microphone** button and say:

### 🇬🇧 English
* *"Scroll down"* / *"Scroll up"* (smooth scroll)
* *"Read this page"* / *"Read text"* (starts reading body content)
* *"Stop reading"* (stops audio playback)
* *"Explain this page"* (provides summary)
* *"How do I fill this form?"* (reads out form fields explanation)
* *"Show reading ruler"* / *"Ruler"*
* *"Focus mode"* (spotlight)
* *"Large text"* / *"Contrast mode"*
* *"Dyslexia font"*

### 🇮🇳 Marathi (मराठी)
* *"जरा खाली घे"* / *"वर घे"*
* *"मला हे वाचून दाखव"* / *"हे वाच"*
* *"वाचणे थांबव"* / *"थांब"*
* *"हे मला समजलं नाही"* / *"मराठीत समजाव"*
* *"हा फॉर्म कसा भरायचा"*
* *"वाचन मोजपट्टी"* / *"रूलर"*
* *"लक्ष केंद्रित करा"* / *"फोकस"*

### 🇮🇳 Hindi (हिन्दी)
* *"थोड़ा नीचे करो"* / *"ऊपर करो"*
* *"मुझे यह पढ़कर सुनाओ"* / *"इसे पढ़ो"*
* *"पढ़ना बंद करो"* / *"रुको"*
* *"मुझे समझ नहीं आया"* / *"हिंदी में समझाओ"*
* *"यह फॉर्म कैसे भरना है"*
* *"रीडिंग रूलर"* / *"फोकस"*

---

## ⚙ Advanced AI Setup (Optional)

To enable advanced AI question-answering (e.g. asking *"What is EMI?"* while viewing the test page) and deep summarizations:
1. Open the extension popup.
2. Click the **Settings Gear** icon in the top right.
3. Paste your **Gemini API Key** in the input field.
4. Click **Save**.
5. Close Settings. The assistant will now use the Gemini LLM for deep explanations!

---

## 🧪 Testing Your Companion

A test page has been included in the directory. To open it and test:
1. Double-click or open `test-page.html` in Chrome:
   `file:///C:/Users/Nikhil%20Patil/.gemini/antigravity/scratch/inclusive-web-assistant/test-page.html`
2. Open the extension companion.
3. Try saying: *"How do I fill this form?"* or *"Explain this page"* or *"Show reading ruler"*.
