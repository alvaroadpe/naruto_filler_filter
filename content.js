const GITHUB_DATA_URL = "https://raw.githubusercontent.com/TU_USUARIO/TU_REPO/main/episodes.json";
let episodeMap = {};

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
  let badge = document.getElementById("naruto-status-badge");
  if (!badge) {
    badge = document.createElement("div");
    badge.id = "naruto-status-badge";
    document.body.appendChild(badge);
  }
  return badge;
}

function checkEpisode() {
  const titleContainer = document.querySelector('[data-uia="video-title"]');
  const badge = getBadge();
  if (!titleContainer) return;

  const fullText = titleContainer.innerText || "";
  if (!/shippuden/i.test(fullText)) {
    badge.className = "hide";
    return;
  }

  // Extrae el número tras "E", "Ep." o "Episodio" sin importar la temporada
  const match = fullText.match(/\bE(?:p\.?|pisodio)?\s*(\d+)\b/i);
  if (match) {
    const epNumber = parseInt(match[1], 10);
    const status = episodeMap[epNumber];

    if (status) {
      badge.textContent = `Ep. ${epNumber} — ${status}`;
      badge.className = "show " + status.toLowerCase().split(" ")[0];
      return;
    }
  }

  badge.className = "hide";
}

loadData();
new MutationObserver(checkEpisode).observe(document.body, { childList: true, subtree: true });
