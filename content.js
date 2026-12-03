const GITHUB_DATA_URL = "https://raw.githubusercontent.com/alvaroadpe/naruto_filler_filter/main/episodes.json";
let episodeMap = {};

function normalize(str) {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function buildMap(data) {
  episodeMap = {};
  for (const [start, end, type] of data.ranges || []) {
    for (let ep = start; ep <= end; ep++) {
      episodeMap[ep] = data.labels[type] || type;
    }
  }
}

async function loadData() {
  const cached = localStorage.getItem("naruto_ep_data_v2");
  if (cached) buildMap(JSON.parse(cached));

  try {
    const res = await fetch(GITHUB_DATA_URL, { cache: "no-store" });
    if (res.ok) {
      const freshData = await res.json();
      localStorage.setItem("naruto_ep_data_v2", JSON.stringify(freshData));
      buildMap(freshData);
      checkEpisode();
    }
  } catch (err) {
    console.warn("Naruto Detector: using local cache.", err);
  }
}

function getBadge() {
  const container = document.fullscreenElement || document.body;
  let badge = document.getElementById("naruto-status-badge");
  if (!badge) {
    badge = document.createElement("div");
    badge.id = "naruto-status-badge";
  }
  if (badge.parentElement !== container) {
    container.appendChild(badge);
  }
  return badge;
}

function isTitleVisible(el) {
  if (!el) return false;
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return false;

  let current = el;
  while (current && current !== document.body) {
    const style = window.getComputedStyle(current);
    if (
      style.display === "none" ||
      style.visibility === "hidden" ||
      parseFloat(style.opacity) < 0.1
    ) {
      return false;
    }
    current = current.parentElement;
  }
  return true;
}

function checkEpisode() {
  const badge = getBadge();

  if (!location.pathname.startsWith("/watch")) {
    if (badge.className !== "hide") badge.className = "hide";
    return;
  }

  const titleContainer = document.querySelector('[data-uia="video-title"]');
  if (!isTitleVisible(titleContainer)) {
    if (badge.className !== "hide") badge.className = "hide";
    return;
  }

  const parts = Array.from(titleContainer.querySelectorAll("h4, span"))
    .map(el => el.textContent.trim())
    .filter(Boolean);
  const rawText = parts.length > 0 ? parts.join(" ") : (titleContainer.innerText || "");
  const fullText = normalize(rawText);

  if (!fullText.includes("shippuden")) {
    if (badge.className !== "hide") badge.className = "hide";
    return;
  }

  const match = fullText.match(/(?:\b|shippuden)e(?:p\.?|pisode|pisodio)?\s*(\d+)/);
  if (match) {
    const epNumber = parseInt(match[1], 10);
    const status = episodeMap[epNumber];

    if (status) {
      const nextText = `Ep. ${epNumber} — ${status}`;
      const nextClass = "show " + status.toLowerCase().split(" ")[0];
      if (badge.textContent !== nextText) badge.textContent = nextText;
      if (badge.className !== nextClass) badge.className = nextClass;
      return;
    }
  }

  if (badge.className !== "hide") badge.className = "hide";
}

loadData();
setInterval(checkEpisode, 300);