(() => {
  const API = "https://api.dictionaryapi.dev/api/v2/entries/en/";
  const MAX_POS = 2;   // parts of speech to show
  const MAX_DEFS = 2;  // definitions per part of speech
  const MAX_SYN = 5;   // synonyms at the end
  const cache = new Map();
  let host = null;

  const CSS = `
    :host { all: initial; }
    .box {
      font: 14px/1.45 system-ui, -apple-system, "Segoe UI", sans-serif;
      background: #1e1e24; color: #f1f1f4;
      border: 1px solid #3a3a44; border-radius: 10px;
      box-shadow: 0 8px 24px rgba(0,0,0,.35);
      padding: 12px 14px; width: 320px; max-width: 80vw;
    }
    .head { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
    .word { font-size: 17px; font-weight: 700; }
    .ipa  { color: #9fb4ff; font-size: 13px; }
    .pos  { margin-top: 8px; font-style: italic; color: #ffb86b; font-size: 12px; text-transform: lowercase; }
    ol    { margin: 2px 0 0 18px; padding: 0; }
    li    { margin: 2px 0; }
    .syn  { margin-top: 10px; padding-top: 8px; border-top: 1px solid #3a3a44; font-size: 13px; color: #b9e6b0; }
    .syn b { color: #8d8d99; font-weight: 600; }
    .msg  { color: #c8c8d0; }
  `;

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function removePopup() {
    if (host) { host.remove(); host = null; }
  }

  function showPopup(rect, buildContent) {
    removePopup();
    host = document.createElement("div");
    host.style.cssText = "position:absolute;z-index:2147483647;all:initial;position:absolute;z-index:2147483647;";
    const root = host.attachShadow({ mode: "open" });
    const style = document.createElement("style");
    style.textContent = CSS;
    const box = el("div", "box");
    buildContent(box);
    root.append(style, box);
    document.body.appendChild(host);

    // position just below the word, keep inside viewport horizontally
    const w = 340;
    let left = rect.left + window.scrollX;
    const maxLeft = window.scrollX + document.documentElement.clientWidth - w - 8;
    left = Math.max(window.scrollX + 8, Math.min(left, maxLeft));
    let top = rect.bottom + window.scrollY + 8;
    host.style.left = left + "px";
    host.style.top = top + "px";

    // if it overflows the bottom of the viewport, flip above the word
    const h = box.getBoundingClientRect().height;
    if (rect.bottom + h + 16 > window.innerHeight && rect.top - h - 16 > 0) {
      host.style.top = rect.top + window.scrollY - h - 8 + "px";
    }
  }

  function parse(data) {
    // group meanings by part of speech across all returned entries
    const groups = new Map();
    let ipa = "";
    for (const entry of data) {
      if (!ipa) {
        ipa = entry.phonetic ||
          (entry.phonetics || []).map(p => p.text).find(Boolean) || "";
      }
      for (const m of entry.meanings || []) {
        if (!groups.has(m.partOfSpeech)) groups.set(m.partOfSpeech, { defs: [], syn: [] });
        const g = groups.get(m.partOfSpeech);
        for (const d of m.definitions || []) {
          g.defs.push(d.definition);
          g.syn.push(...(d.synonyms || []));
        }
        g.syn.push(...(m.synonyms || []));
      }
    }
    const parts = [...groups.entries()].slice(0, MAX_POS).map(([pos, g]) => ({
      pos,
      defs: g.defs.slice(0, MAX_DEFS),
      syn: g.syn
    }));
    const syn = [...new Set(parts.flatMap(p => p.syn))].slice(0, MAX_SYN);
    return { ipa, parts, syn };
  }

  function render(box, word, info) {
    const head = el("div", "head");
    head.append(el("span", "word", word));
    if (info.ipa) head.append(el("span", "ipa", info.ipa));
    box.append(head);

    for (const p of info.parts) {
      box.append(el("div", "pos", p.pos));
      const ol = el("ol");
      for (const d of p.defs) ol.append(el("li", "", d));
      box.append(ol);
    }
    if (info.syn.length) {
      const s = el("div", "syn");
      s.append(el("b", "", "Synonyms: "), document.createTextNode(info.syn.join(", ")));
      box.append(s);
    }
  }

  async function lookup(word) {
    if (cache.has(word)) return cache.get(word);
    const r = await browser.runtime.sendMessage({ type: "lookup", word });
    if (!r || r.status === "error") throw new Error("network");
    if (r.status === "notfound") throw new Error("notfound");
    const info = parse(r.data);
    cache.set(word, info);
    return info;
  }

  document.addEventListener("dblclick", async (e) => {
    if (host && e.composedPath().includes(host)) return;
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;

    // clean the selected text: trim spaces and surrounding punctuation
    const word = sel.toString().trim().replace(/^[^\p{L}]+|[^\p{L}'-]+$/gu, "");
    if (!word || /\s/.test(word) || word.length > 40) return;

    const rect = sel.getRangeAt(0).getBoundingClientRect();
    showPopup(rect, box => box.append(el("div", "msg", "Looking up “" + word + "”…")));

    try {
      const info = await lookup(word.toLowerCase());
      showPopup(rect, box => render(box, word, info));
    } catch (err) {
      const text = err.message === "network"
        ? "Couldn’t reach the dictionary. Try again."
        : "No definition found for “" + word + "”.";
      showPopup(rect, box => box.append(el("div", "msg", text)));
    }
  });

  // close on click elsewhere, Escape, or scroll-away
  document.addEventListener("mousedown", (e) => {
    if (host && !e.composedPath().includes(host)) removePopup();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") removePopup();
  });
})();
