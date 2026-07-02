// background.js
chrome.bookmarks.onCreated.addListener(async (id, bookmark) => {
  if (!bookmark.url) return;

  const { bookmarks = {} } = await chrome.storage.local.get("bookmarks");
  const url = bookmark.url;
  let parsedUrl;
  try { parsedUrl = new URL(url); } catch { return; }

  bookmarks[id] = {
    id,
    url,
    title: bookmark.title || "",
    description: "",
    note: "",
    tags: [],
    domain: parsedUrl.hostname.replace("www.", ""),
    savedAt: Date.now(),
  };

  // Auto-description for Google/Bing/DuckDuckGo searches
  const searchDesc = getSearchDescription(parsedUrl);
  if (searchDesc) {
    bookmarks[id].description = searchDesc;
    await chrome.storage.local.set({ bookmarks });
    return;
  }

  await chrome.storage.local.set({ bookmarks });

  // Try live tab first
  const tabs = await chrome.tabs.query({ url });
  const tab = tabs[0];

  if (tab?.id) {
    try {
      await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["src/content.js"] });
    } catch (_) {}

    chrome.tabs.sendMessage(tab.id, { type: "GET_META" }, async (meta) => {
      if (chrome.runtime.lastError || !meta) return;
      const { bookmarks = {} } = await chrome.storage.local.get("bookmarks");
      if (bookmarks[id]) {
        Object.assign(bookmarks[id], meta);
        chrome.storage.local.set({ bookmarks });
      }
    });
  } else {
    // Fallback: fetch page and parse meta
    try {
      const res = await fetch(url);
      const html = await res.text();
      const doc = new DOMParser().parseFromString(html, "text/html");
      const getMeta = (n) =>
        doc.querySelector(`meta[name="${n}"], meta[property="${n}"]`)?.content || "";

      const { bookmarks = {} } = await chrome.storage.local.get("bookmarks");
      if (bookmarks[id]) {
        bookmarks[id].description = getMeta("description") || getMeta("og:description");
        bookmarks[id].title = doc.title || bookmarks[id].title;
        bookmarks[id].image = getMeta("og:image");
        bookmarks[id].tags = getMeta("keywords").split(",").map(k => k.trim()).filter(Boolean).slice(0, 5);
        chrome.storage.local.set({ bookmarks });
      }
    } catch (_) {}
  }
});

function getSearchDescription(url) {
  const host = url.hostname;
  const q = url.searchParams.get("q") ||
             url.searchParams.get("query") ||
             url.searchParams.get("p") ||
             url.searchParams.get("text");

  if (!q) return null;

  if (host.includes("google.")) return `Google search: "${q}"`;
  if (host.includes("bing.com")) return `Bing search: "${q}"`;
  if (host.includes("duckduckgo.com")) return `DuckDuckGo search: "${q}"`;
  if (host.includes("yahoo.com")) return `Yahoo search: "${q}"`;
  if (host.includes("youtube.com") && url.pathname === "/results") return `YouTube search: "${q}"`;

  return null;
}
