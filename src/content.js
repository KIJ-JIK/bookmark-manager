// content.js — extracts metadata from the page
chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
  if (msg.type !== "GET_META") return;

  const getMeta = (name) =>
    document.querySelector(`meta[name="${name}"], meta[property="${name}"]`)
      ?.content || "";

  reply({
    title: document.title,
    description: getMeta("description") || getMeta("og:description"),
    image: getMeta("og:image"),
    keywords: getMeta("keywords")
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean)
      .slice(0, 5),
  });

  return true; // keep channel open for async reply
});
