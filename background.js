const API = "https://api.dictionaryapi.dev/api/v2/entries/en/";

// The fetch runs here (not in the page) so strict page CSP rules
// on sites like ChatGPT can't block it.
browser.runtime.onMessage.addListener((msg) => {
  if (!msg || msg.type !== "lookup") return;
  return fetch(API + encodeURIComponent(msg.word))
    .then(async (res) => {
      if (res.status === 404) return { status: "notfound" };
      if (!res.ok) return { status: "error" };
      return { status: "ok", data: await res.json() };
    })
    .catch(() => ({ status: "error" }));
});
