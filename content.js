const GITHUB_DATA_URL = "https://raw.githubusercontent.com/alvaroadpe/naruto_filler_filter/main/episodes.json";

let seasonStart = {};
let episodeMap = {};

function buildMap(data) {
  seasonStart = data.seasonStart || {};
  episodeMap = {};
  for (const [start, end, type] of data.ranges || []) {
    for (let ep = start; ep <= end; ep++) {
      episodeMap[ep] = data.labels[type] || type;
    }
  }
}

async function loadData() {
  // Carga caché local primero para respuesta instantánea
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

  // Funciona en español de Latinoamérica y España ("T1:E5", "Temporada 1: Ep. 5")
  const match = fullText.match(/T(?:emporada)?\s*(\d+)\s*:\s*E(?:p\.?|pisodio)?\s*(\d+)/i);
  if (match) {
    const season = parseInt(match[1], 10);
    const epInSeason = parseInt(match[2], 10);
    const globalEp = (seasonStart[season] || 1) + epInSeason - 1;
    const status = episodeMap[globalEp];

    if (status) {
      badge.textContent = `Ep. ${globalEp} — ${status}`;
      badge.className = "show " + status.toLowerCase().split(" ")[0];
      return;
    }
  }

  badge.className = "hide";
}

loadData();
new MutationObserver(checkEpisode).observe(document.body, { childList: true, subtree: true });
