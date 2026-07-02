// popup.js
const list = document.getElementById("list");
const empty = document.getElementById("empty");
const search = document.getElementById("search");

let allBookmarks = {};

async function load() {
  const { bookmarks = {} } = await chrome.storage.local.get("bookmarks");
  allBookmarks = bookmarks;
  render(Object.values(allBookmarks).reverse());
}

function render(items) {
  list.innerHTML = "";
  if (!items.length) { empty.classList.add("visible"); return; }
  empty.classList.remove("visible");

  items.forEach((bm) => {
    const li = document.createElement("li");
    li.className = "item";
    li.innerHTML = `
      <div class="item-top">
        <span class="item-title" title="${bm.title || bm.url}">${bm.title || bm.url}</span>
        <span class="item-domain">${bm.domain}</span>
      </div>
      ${bm.description ? `<div class="item-desc">${bm.description}</div>` : ""}
      ${bm.tags?.length ? `<div class="item-tags">${bm.tags.map(t => `<span class="tag">${t}</span>`).join("")}</div>` : ""}
      <div class="note-row">
        <input class="note-input" data-id="${bm.id}" placeholder="${bm.description || 'add a note…'}" value="${bm.note || ""}" />
        <button class="del-btn" data-id="${bm.id}" title="Remove">×</button>
      </div>
    `;

    // Open URL on title click
    li.querySelector(".item-title").addEventListener("click", () => {
      chrome.tabs.create({ url: bm.url });
    });

    // Save note on blur
    const noteInput = li.querySelector(".note-input");
    noteInput.addEventListener("blur", async () => {
      const { bookmarks = {} } = await chrome.storage.local.get("bookmarks");
      if (bookmarks[bm.id]) {
        bookmarks[bm.id].note = noteInput.value;
        await chrome.storage.local.set({ bookmarks });
      }
    });

    // Delete
    li.querySelector(".del-btn").addEventListener("click", async (e) => {
      e.stopPropagation();
      const { bookmarks = {} } = await chrome.storage.local.get("bookmarks");
      delete bookmarks[bm.id];
      await chrome.storage.local.set({ bookmarks });
      load();
    });

    list.appendChild(li);
  });
}

search.addEventListener("input", () => {
  const q = search.value.toLowerCase();
  const filtered = Object.values(allBookmarks).reverse().filter((bm) =>
    [bm.title, bm.url, bm.description, bm.note, ...(bm.tags || [])]
      .join(" ").toLowerCase().includes(q)
  );
  render(filtered);
});

// Refresh when storage changes (e.g. background adds a new bookmark)
chrome.storage.onChanged.addListener(load);

load();
