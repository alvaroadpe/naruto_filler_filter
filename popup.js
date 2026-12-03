const DATA_URL = "https://raw.githubusercontent.com/alvaroadpe/naruto_filler_filter/main/episodes.json";
const STORAGE_KEY = "naruto_ep_data_v2";

let episodes = [];
let activeFilter = "all";
let searchQuery = "";

function buildList(data) {
  const labels = data.labels || {};
  const map = new Map();
  for (const [start, end, type] of data.ranges || []) {
    const label = labels[type] || type;
    for (let ep = start; ep <= end; ep++) {
      map.set(ep, label);
    }
  }
  episodes = Array.from(map.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([ep, status]) => ({ ep, status }));
  render();
}

function render() {
  const listEl = document.getElementById("episode-list");
  const filtered = episodes.filter(({ ep, status }) => {
    const matchesFilter = activeFilter === "all" || status === activeFilter;
    const matchesSearch = !searchQuery || String(ep).includes(searchQuery.trim());
    return matchesFilter && matchesSearch;
  });

  listEl.innerHTML = filtered
    .map(({ ep, status }) => {
      const slug = status.toLowerCase().split(" ")[0];
      return `<li><span>Episode ${ep}</span><span class="tag ${slug}">${status}</span></li>`;
    })
    .join("");
}

document.querySelectorAll(".filters button").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filters button").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeFilter = btn.dataset.filter;
    render();
  });
});

document.getElementById("search").addEventListener("input", (e) => {
  searchQuery = e.target.value;
  render();
});

async function init() {
  try {
    const cached = localStorage.getItem(STORAGE_KEY);
    if (cached) buildList(JSON.parse(cached));

    const res = await fetch(DATA_URL, { cache: "no-store" });
    if (res.ok) {
      const fresh = await res.json();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      buildList(fresh);
    }
  } catch (err) {
    console.warn("Popup failed to load episodes:", err);
  }
}

init();