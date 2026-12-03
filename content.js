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
  const cached = localStorage.getItem("naruto_ep_data");
  if (cached) buildMap(JSON.parse(cached));

  try {
    const res = await fetch(GITHUB_DATA_URL, { cache: "no-store" });
    if (res.ok) {
      const freshData = await res.json();
      localStorage.setItem("naruto_ep_data", JSON.stringify(freshData));
      buildMap(freshData);
      checkEpisode();
    }
  } catch (err) {
    console.warn("Naruto Detector: usando caché local.", err);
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

function checkEpisode() {
  const titleContainer = document.querySelector('[data-uia="video-title"]');
  if (!titleContainer) return;

  const badge = getBadge();
  const parts = Array.from(titleContainer.querySelectorAll("h4, span"))
    .map(el => el.textContent.trim())
    .filter(Boolean);
  const rawText = parts.length > 0 ? parts.join(" ") : (titleContainer.innerText || "");
  const fullText = normalize(rawText);

  if (!fullText.includes("shippuden")) {
    badge.className = "hide";
    return;
  }

  const match = fullText.match(/(?:\b|shippuden)e(?:p\.?|pisodio)?\s*(\d+)/);
  if (match) {
    const epNumber = parseInt(match[1], 10);
    const status = episodeMap[epNumber];

    if (status) {
      badge.textContent = `Ep. ${epNumber} — ${status}`;
      badge.className = "show " + status.toLowerCase().split(" ")[0];
    }
  }
}

loadData();
new MutationObserver(checkEpisode).observe(document.body, { childList: true, subtree: true });