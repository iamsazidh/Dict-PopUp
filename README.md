# 📖 Double-Click Dictionary

> A tiny Firefox extension: **double-click any word on any webpage** and get its meaning in a clean popup, right where you clicked. ⚡

---

## 🎯 Purpose

Looking up a word usually means opening a new tab, searching, and losing your place. **Double-Click Dictionary** removes that friction. You stay on the page, double-click the word, read a short definition, and keep going.

It is built for quick, lightweight lookups: short definitions only, no clutter. 🧠

---

## ✨ Features

- 🖱️ **Double-click to look up** any single word on any page
- 🔊 **IPA pronunciation** shown next to the word
- 🏷️ **Up to 2 parts of speech** (noun, verb, adjective, etc.)
- 📝 **Up to 2 definitions** for each part of speech
- 🔗 **Synonyms** listed at the end
- 🎨 **Dark popup** that is isolated from the page's own styles (Shadow DOM)
- 🚀 **Cached lookups**, so repeated words appear instantly
- ⌨️ **Easy to close:** click elsewhere or press `Esc`
- 🛡️ **Works on strict sites** like ChatGPT, because requests are made from the background script

---

## 🖼️ Preview

<!-- Add a screenshot to the screenshots/ folder and uncomment the line below -->
<!-- ![Popup preview](screenshots/preview.png) -->

The popup looks like this:

```
serendipity  /ˌsɛ.ɹən.ˈdɪ.pɪ.ti/

noun
1. A combination of events which have come together by chance...
2. An unsought, unintended, and/or unexpected, but fortunate, discovery...

Synonyms: chance, luck
```

---

## 📦 Installation

### Option 1: Signed `.xpi` (recommended) ✅

1. Go to the [**Releases**](../../releases) page of this repository.
2. Download the latest `.xpi` file.
3. Drag it into a Firefox window, or open `about:addons` → ⚙️ → **Install Add-on From File...**
4. Click **Add** to confirm.

### Option 2: Load temporarily (for development) 🛠️

1. Clone or download this repository.
2. Open `about:debugging#/runtime/this-firefox` in Firefox.
3. Click **Load Temporary Add-on...** and select `manifest.json`.

> ⚠️ Temporary add-ons are removed when Firefox closes.

---

## 🚀 Usage

1. Open any website.
2. **Double-click a word.**
3. Read the popup. Click anywhere else or press `Esc` to close it.

Only single words are supported. Selections that contain spaces are ignored.

---

## ⚙️ Customization

At the top of `content.js` you can change how much is shown:

```js
const MAX_POS = 2;   // parts of speech to show
const MAX_DEFS = 2;  // definitions per part of speech
const MAX_SYN = 5;   // number of synonyms
```

---

## 🗂️ Project Structure

```
double-click-dictionary/
├── manifest.json     # Extension configuration and permissions
├── background.js     # Fetches definitions from the API
├── content.js        # Detects double-clicks and renders the popup
├── screenshots/      # Images used in this README
├── README.md
└── LICENSE
```

---

## 🔒 Privacy

When you double-click a word, **only that word** is sent to [dictionaryapi.dev](https://dictionaryapi.dev/) to fetch its definition. Nothing else is collected, stored, or tracked. 🙌

---

## 🙏 Credits

- 📚 Definitions come from the free [Free Dictionary API](https://dictionaryapi.dev/), which uses data from [Wiktionary](https://en.wiktionary.org/) under the [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) license.
- 🤖 **This extension was built with [Claude](https://claude.ai), an AI assistant made by Anthropic**, in collaboration with [Md Sazid Hasan](https://github.com/iamsazidh).

---

## 📄 License

Released under the [MIT License](LICENSE). Feel free to use, modify, and share. 💙
