// MNCollections.org Redesign Prototype — Interactive Controller
// Demonstrates: Object & Entity Advanced Search, Back-Button URL State Preservation,
// Multi-Mode Featured Galleries, Redesigned Contributor Profiles, WCAG 2.2 AA Modals,
// and MALHM Staff Data Sync Monitor with Force Re-Sync.

(function () {
  const DATA = window.MNC_DATA;

  const state = {
    view: "explore", // explore | galleries | contributors | sync | guide
    searchMode: "objects", // objects | entities
    query: "",
    counties: new Set(),
    contributors: new Set(),
    decades: new Set(),
    types: new Set(),
    advAccession: "",
    advYearFrom: "",
    advYearTo: "",
    advRights: "",
    advHighResOnly: false,
    advPilotOnly: false,
    sort: "relevance",
    layout: "grid", // grid | list
    galleryMode: "grid", // grid | story | timeline
    activeGalleryId: "gal-mvhm",
    storyIndex: 0,
    selectedContributorId: null,
    activeModalObjectId: null,
    zoomLevel: 1,
    citationFormat: "chicago",
    metaSchema: "standard",
    syncSites: DATA.contributors.map((c) => ({ ...c })),
    syncLogs: [
      "[16:15:02 CT] SYNC OK   mvhm (UMN Veterinary History Museum) — 1,224 public / 7,200 Providence records verified (18s).",
      "[16:12:41 CT] SYNC OK   rchs (Ramsey County Historical Society) — 18,420 records indexed, sitemap delta updated.",
      "[16:08:19 CT] SYNC OK   slchs (St. Louis County Historical Society) — 24,890 records verified.",
      "[15:40:00 CT] SYNC WARN dchs (Dakota County Historical Society) — upstream Providence API timeout; automatic retry queued.",
      "[02:14:11 CT] SYNC ERR  otchs (Otter Tail County Historical Society) — 14 media checksum mismatches; force re-sync recommended."
    ]
  };

  let lastFocusedEl = null;

  // --- SVG Archival Thumbnail Generator (Clean, crisp, domain-authentic visuals) ---
  function renderArchivalArt(obj) {
    const [c1, c2, c3] = obj.palette || ["#274C77", "#A67C37", "#EFE8DA"];
    if (obj.motif === "artifact-instrument") {
      return `<svg viewBox="0 0 400 300" role="img" aria-label="${escapeHtml(obj.altText)}">
        <rect width="400" height="300" fill="${c3}"/>
        <rect x="18" y="18" width="364" height="264" fill="none" stroke="${c2}" stroke-opacity="0.45" stroke-width="1.5"/>
        <circle cx="200" cy="145" r="82" fill="${c1}" fill-opacity="0.1"/>
        <g transform="translate(80, 118) rotate(-14 120 30)">
          <rect x="10" y="20" width="165" height="16" rx="4" fill="${c2}"/>
          <rect x="175" y="16" width="65" height="24" rx="3" fill="${c1}"/>
          <line x1="186" y1="22" x2="228" y2="22" stroke="${c3}" stroke-width="2"/>
          <line x1="186" y1="28" x2="228" y2="28" stroke="${c3}" stroke-width="2"/>
          <line x1="186" y1="34" x2="228" y2="34" stroke="${c3}" stroke-width="2"/>
          <circle cx="26" cy="28" r="4" fill="${c3}"/>
        </g>
        <text x="32" y="264" font-family="IBM Plex Mono, monospace" font-size="11" fill="${c1}">${escapeHtml(obj.id)} · ${obj.year}</text>
      </svg>`;
    }
    if (obj.motif === "photo-portrait") {
      return `<svg viewBox="0 0 400 300" role="img" aria-label="${escapeHtml(obj.altText)}">
        <rect width="400" height="300" fill="${c3}"/>
        <rect x="34" y="24" width="332" height="252" fill="#FBF8F1" stroke="#C5B9A5" stroke-width="2"/>
        <rect x="52" y="40" width="296" height="196" fill="${c1}" fill-opacity="0.88"/>
        <rect x="52" y="162" width="296" height="74" fill="${c2}" fill-opacity="0.45"/>
        <circle cx="145" cy="118" r="18" fill="${c3}" fill-opacity="0.8"/>
        <path d="M115 182 Q145 142 175 182 Z" fill="${c3}" fill-opacity="0.72"/>
        <circle cx="200" cy="110" r="20" fill="${c3}" fill-opacity="0.9"/>
        <path d="M168 182 Q200 138 232 182 Z" fill="${c3}" fill-opacity="0.85"/>
        <circle cx="255" cy="118" r="18" fill="${c3}" fill-opacity="0.8"/>
        <path d="M225 182 Q255 142 285 182 Z" fill="${c3}" fill-opacity="0.72"/>
        <text x="52" y="258" font-family="IBM Plex Mono, monospace" font-size="11" fill="#524B45">ARCHIVAL PRINT · ${escapeHtml(obj.id)}</text>
      </svg>`;
    }
    if (obj.motif === "photo-harbor") {
      return `<svg viewBox="0 0 400 300" role="img" aria-label="${escapeHtml(obj.altText)}">
        <rect width="400" height="300" fill="${c3}"/>
        <rect x="28" y="22" width="344" height="256" fill="#FBF8F1" stroke="#C5B9A5" stroke-width="2"/>
        <rect x="44" y="38" width="312" height="118" fill="${c2}" fill-opacity="0.35"/>
        <rect x="44" y="156" width="312" height="84" fill="${c1}" fill-opacity="0.85"/>
        <polygon points="62,156 178,108 178,156" fill="${c1}"/>
        <rect x="190" y="128" width="128" height="28" rx="10" fill="#231F20" fill-opacity="0.85"/>
        <rect x="220" y="110" width="16" height="18" fill="#231F20"/>
        <line x1="58" y1="184" x2="340" y2="184" stroke="${c3}" stroke-opacity="0.35" stroke-width="2"/>
        <line x1="88" y1="204" x2="310" y2="204" stroke="${c3}" stroke-opacity="0.25" stroke-width="2"/>
        <text x="44" y="262" font-family="IBM Plex Mono, monospace" font-size="11" fill="#524B45">${escapeHtml(obj.id)} · ${obj.year}</text>
      </svg>`;
    }
    if (obj.motif === "map") {
      return `<svg viewBox="0 0 400 300" role="img" aria-label="${escapeHtml(obj.altText)}">
        <rect width="400" height="300" fill="${c1}"/>
        <rect x="16" y="16" width="368" height="268" fill="none" stroke="${c3}" stroke-opacity="0.55" stroke-width="1.5"/>
        <g stroke="${c3}" stroke-opacity="0.25" stroke-width="1">
          <line x1="80" y1="16" x2="80" y2="284"/><line x1="160" y1="16" x2="160" y2="284"/>
          <line x1="240" y1="16" x2="240" y2="284"/><line x1="320" y1="16" x2="320" y2="284"/>
          <line x1="16" y1="80" x2="384" y2="80"/><line x1="16" y1="150" x2="384" y2="150"/><line x1="16" y1="220" x2="384" y2="220"/>
        </g>
        <path d="M24 210 C110 190, 145 95, 235 125 C295 145, 330 85, 376 72" fill="none" stroke="${c3}" stroke-width="5" stroke-linecap="round"/>
        <path d="M55 245 L155 170 L275 182 L355 130" fill="none" stroke="${c3}" stroke-dasharray="6 5" stroke-width="2"/>
        <circle cx="332" cy="236" r="22" fill="none" stroke="${c3}" stroke-width="1.5"/>
        <text x="327" y="240" font-family="IBM Plex Mono, monospace" font-size="12" fill="${c3}">N</text>
        <text x="30" y="266" font-family="IBM Plex Mono, monospace" font-size="11" fill="${c3}">SURVEY PLAT · ${escapeHtml(obj.id)}</text>
      </svg>`;
    }
    if (obj.motif === "textile") {
      return `<svg viewBox="0 0 400 300" role="img" aria-label="${escapeHtml(obj.altText)}">
        <rect width="400" height="300" fill="${c3}"/>
        <rect x="0" y="72" width="400" height="24" fill="${c1}"/>
        <rect x="0" y="106" width="400" height="14" fill="${c2}"/>
        <rect x="0" y="198" width="400" height="14" fill="${c2}"/>
        <rect x="0" y="222" width="400" height="24" fill="${c1}"/>
        <rect x="148" y="128" width="104" height="62" rx="6" fill="#FBF9F4" stroke="${c1}" stroke-width="2"/>
        <text x="200" y="164" text-anchor="middle" font-family="Libre Baskerville, serif" font-size="13" fill="${c1}">MN WOOL</text>
        <text x="24" y="280" font-family="IBM Plex Mono, monospace" font-size="11" fill="#524B45">${escapeHtml(obj.id)} · ${obj.year}</text>
      </svg>`;
    }
    if (obj.motif === "audio") {
      return `<svg viewBox="0 0 400 300" role="img" aria-label="${escapeHtml(obj.altText)}">
        <rect width="400" height="300" fill="${c3}"/>
        <rect x="24" y="24" width="352" height="252" rx="8" fill="#FBF9F4" stroke="${c1}" stroke-opacity="0.35"/>
        <g fill="${c1}">
          <rect x="64" y="135" width="8" height="30" rx="3"/><rect x="82" y="112" width="8" height="76" rx="3"/>
          <rect x="100" y="92" width="8" height="116" rx="3"/><rect x="118" y="120" width="8" height="60" rx="3"/>
          <rect x="136" y="78" width="8" height="144" rx="3"/><rect x="154" y="108" width="8" height="84" rx="3"/>
          <rect x="172" y="125" width="8" height="50" rx="3"/><rect x="190" y="88" width="8" height="124" rx="3"/>
          <rect x="208" y="104" width="8" height="92" rx="3"/><rect x="226" y="130" width="8" height="40" rx="3"/>
          <rect x="244" y="96" width="8" height="108" rx="3"/><rect x="262" y="115" width="8" height="70" rx="3"/>
          <rect x="280" y="84" width="8" height="132" rx="3"/><rect x="298" y="118" width="8" height="64" rx="3"/>
          <rect x="316" y="134" width="8" height="32" rx="3"/>
        </g>
        <text x="44" y="256" font-family="IBM Plex Mono, monospace" font-size="11" fill="${c2}">ORAL HISTORY + WCAG TRANSCRIPT · ${escapeHtml(obj.id)}</text>
      </svg>`;
    }
    // manuscript default
    return `<svg viewBox="0 0 400 300" role="img" aria-label="${escapeHtml(obj.altText)}">
      <rect width="400" height="300" fill="${c3}"/>
      <rect x="56" y="22" width="288" height="256" fill="#FBF8F0" stroke="#CBBFA9" stroke-width="2"/>
      <rect x="76" y="44" width="248" height="10" fill="${c1}" fill-opacity="0.85"/>
      <rect x="76" y="64" width="180" height="6" fill="${c2}" fill-opacity="0.7"/>
      <g fill="#7C7062" fill-opacity="0.45">
        <rect x="76" y="92" width="248" height="5"/><rect x="76" y="108" width="236" height="5"/>
        <rect x="76" y="124" width="244" height="5"/><rect x="76" y="140" width="210" height="5"/>
        <rect x="76" y="168" width="248" height="5"/><rect x="76" y="184" width="228" height="5"/>
        <rect x="76" y="200" width="194" height="5"/>
      </g>
      <text x="76" y="254" font-family="IBM Plex Mono, monospace" font-size="11" fill="${c1}">${escapeHtml(obj.id)} · ${obj.year}</text>
    </svg>`;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // --- URL Hash State Sync (Fixes Back-Button Behavior Required by RFP) ---
  function pushUrlState() {
    const params = new URLSearchParams();
    params.set("view", state.view);
    if (state.searchMode !== "objects") params.set("mode", state.searchMode);
    if (state.query) params.set("q", state.query);
    if (state.counties.size) params.set("county", [...state.counties].join(","));
    if (state.contributors.size) params.set("contrib", [...state.contributors].join(","));
    if (state.decades.size) params.set("era", [...state.decades].join(","));
    if (state.types.size) params.set("type", [...state.types].join(","));
    if (state.advPilotOnly) params.set("pilot", "1");
    if (state.selectedContributorId) params.set("museum", state.selectedContributorId);
    if (state.activeModalObjectId) params.set("item", state.activeModalObjectId);
    const nextHash = "#" + params.toString();
    if (window.location.hash !== nextHash) {
      history.pushState(null, "", nextHash);
    }
  }

  function readUrlState() {
    const hash = window.location.hash.replace(/^#/, "");
    const params = new URLSearchParams(hash);
    state.view = params.get("view") || "explore";
    state.searchMode = params.get("mode") || "objects";
    state.query = params.get("q") || "";
    state.counties = new Set((params.get("county") || "").split(",").filter(Boolean));
    state.contributors = new Set((params.get("contrib") || "").split(",").filter(Boolean));
    state.decades = new Set((params.get("era") || "").split(",").filter(Boolean));
    state.types = new Set((params.get("type") || "").split(",").filter(Boolean));
    state.advPilotOnly = params.get("pilot") === "1";
    state.selectedContributorId = params.get("museum") || null;
    state.activeModalObjectId = params.get("item") || null;
  }

  window.addEventListener("popstate", () => {
    readUrlState();
    renderAll();
  });

  // --- Filtering Logic ---
  function getFilteredObjects() {
    const q = state.query.trim().toLowerCase();
    return DATA.objects.filter((obj) => {
      if (q) {
        const hay = [obj.id, obj.title, obj.contributor, obj.county, obj.creator, obj.medium, obj.summary, String(obj.year)].join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (state.counties.size && !state.counties.has(obj.county)) return false;
      if (state.contributors.size && !state.contributors.has(obj.contributorId)) return false;
      if (state.decades.size && !state.decades.has(obj.decade)) return false;
      if (state.types.size && !state.types.has(obj.type)) return false;
      if (state.advAccession && !obj.id.toLowerCase().includes(state.advAccession.trim().toLowerCase())) return false;
      if (state.advYearFrom && obj.year < Number(state.advYearFrom)) return false;
      if (state.advYearTo && obj.year > Number(state.advYearTo)) return false;
      if (state.advRights && !obj.rights.toLowerCase().includes(state.advRights.toLowerCase())) return false;
      if (state.advHighResOnly && !obj.hasHighRes) return false;
      if (state.advPilotOnly && !obj.pilot) return false;
      return true;
    }).sort((a, b) => {
      if (state.sort === "year-asc") return a.year - b.year;
      if (state.sort === "year-desc") return b.year - a.year;
      if (state.sort === "title") return a.title.localeCompare(b.title);
      if (state.sort === "museum") return a.contributor.localeCompare(b.contributor);
      return (b.pilot ? 1 : 0) - (a.pilot ? 1 : 0);
    });
  }

  function getFilteredEntities() {
    const q = state.query.trim().toLowerCase();
    return DATA.entities.filter((ent) => {
      if (q) {
        const hay = [ent.name, ent.entityType, ent.county, ent.bio, ent.associatedMuseums.join(" ")].join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (state.counties.size && !state.counties.has(ent.county)) return false;
      return true;
    });
  }

  // --- Facet Rendering ---
  function renderFacets() {
    const countyCounts = countBy(DATA.objects, "county");
    const contribCounts = countBy(DATA.objects, "contributorId");
    const decadeCounts = countBy(DATA.objects, "decade");
    const typeCounts = countBy(DATA.objects, "type");

    renderFacetList("facet-counties", Object.entries(countyCounts), state.counties, (v) => v);
    renderFacetList(
      "facet-contributors",
      DATA.contributors.map((c) => [c.id, contribCounts[c.id] || 0]),
      state.contributors,
      (id) => {
        const c = DATA.contributors.find((x) => x.id === id);
        return c ? (c.pilot ? c.name + " ★" : c.name) : id;
      }
    );
    renderFacetList("facet-decades", Object.entries(decadeCounts), state.decades, (v) => v);
    renderFacetList("facet-types", Object.entries(typeCounts), state.types, (v) => v);
  }

  function countBy(arr, key) {
    return arr.reduce((acc, item) => {
      acc[item[key]] = (acc[item[key]] || 0) + 1;
      return acc;
    }, {});
  }

  function renderFacetList(containerId, entries, selectedSet, labelFn) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = entries
      .map(([val, count]) => {
        const checked = selectedSet.has(val) ? "checked" : "";
        return `<label class="facet-check">
          <span class="facet-label-text">
            <input type="checkbox" data-facet="${containerId}" value="${escapeHtml(val)}" ${checked}/>
            <span>${escapeHtml(labelFn(val))}</span>
          </span>
          <span class="facet-count">${count}</span>
        </label>`;
      })
      .join("");
  }

  // --- Active Filter Pills ---
  function renderActiveFilters() {
    const wrap = document.getElementById("active-filters");
    const pills = [];
    if (state.query) pills.push({ label: `Search: "${state.query}"`, remove: () => { state.query = ""; document.getElementById("hero-search-input").value = ""; } });
    state.counties.forEach((c) => pills.push({ label: c, remove: () => state.counties.delete(c) }));
    state.contributors.forEach((id) => {
      const m = DATA.contributors.find((x) => x.id === id);
      pills.push({ label: m ? m.name : id, remove: () => state.contributors.delete(id) });
    });
    state.decades.forEach((d) => pills.push({ label: d, remove: () => state.decades.delete(d) }));
    state.types.forEach((t) => pills.push({ label: t, remove: () => state.types.delete(t) }));
    if (state.advPilotOnly) pills.push({ label: "MVHM WCAG 2.2 AA Pilot Only", remove: () => { state.advPilotOnly = false; } });
    if (state.advHighResOnly) pills.push({ label: "High-Res Media Only", remove: () => { state.advHighResOnly = false; } });

    wrap.innerHTML = "";
    pills.forEach((p) => {
      const span = document.createElement("span");
      span.className = "filter-pill";
      span.innerHTML = `<span>${escapeHtml(p.label)}</span><button type="button" aria-label="Remove filter ${escapeHtml(p.label)}">×</button>`;
      span.querySelector("button").addEventListener("click", () => {
        p.remove();
        pushUrlState();
        renderAll();
      });
      wrap.appendChild(span);
    });
  }

  // --- Render Explore Results ---
  function renderExplore() {
    document.getElementById("hero-search-input").value = state.query;
    document.getElementById("hero-search-mode").value = state.searchMode;
    document.getElementById("adv-pilot").checked = state.advPilotOnly;
    document.getElementById("adv-highres").checked = state.advHighResOnly;

    renderFacets();
    renderActiveFilters();

    const grid = document.getElementById("results-container");
    const countEl = document.getElementById("results-count");
    grid.className = "records-grid" + (state.layout === "list" ? " list-view" : "");

    if (state.searchMode === "entities") {
      const ents = getFilteredEntities();
      countEl.innerHTML = `Showing <strong>${ents.length}</strong> cataloged entities (people & organizations) across CollectiveAccess Minnesota`;
      if (!ents.length) {
        grid.innerHTML = `<div class="entity-card"><h3>No matching entities</h3><p>Try clearing a county filter or broadening your search term.</p></div>`;
        return;
      }
      grid.innerHTML = ents.map((e) => `
        <article class="entity-card">
          <div class="entity-type">${escapeHtml(e.entityType)} · ${escapeHtml(e.dates)}</div>
          <h3 style="margin:6px 0 8px;font-size:1.1rem;">${escapeHtml(e.name)}</h3>
          <p style="font-size:0.9rem;color:var(--umber);margin:0 0 12px;">${escapeHtml(e.bio)}</p>
          <div style="font-size:0.84rem;color:var(--umber);margin-bottom:12px;">
            <strong>Primary County:</strong> ${escapeHtml(e.county)} · <strong>Linked Objects:</strong> ${e.relatedCount.toLocaleString()}
          </div>
          <button type="button" class="btn-secondary" data-entity-search="${escapeHtml(e.name.split('(')[0].trim())}">
            View Related Objects →
          </button>
        </article>
      `).join("");
      grid.querySelectorAll("[data-entity-search]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.searchMode = "objects";
          state.query = btn.getAttribute("data-entity-search").split(" ").slice(-1)[0];
          pushUrlState();
          renderAll();
        });
      });
      return;
    }

    const items = getFilteredObjects();
    countEl.innerHTML = `Showing <strong>${items.length}</strong> of <strong>${DATA.objects.length}</strong> sample records (representing <strong>1,500,000+</strong> CollectiveAccess Minnesota objects)`;

    if (!items.length) {
      grid.innerHTML = `<div class="guide-card" style="grid-column:1/-1;"><h3>No collection objects match your current filters</h3><p>Reset filters or broaden your date range to explore holdings across Minnesota.</p><button type="button" class="btn-primary" id="empty-reset-btn">Clear All Filters</button></div>`;
      document.getElementById("empty-reset-btn")?.addEventListener("click", clearAllFilters);
      return;
    }

    grid.innerHTML = items.map((obj) => `
      <article class="record-card">
        <div class="record-thumb">
          ${renderArchivalArt(obj)}
          <span class="record-badge">${escapeHtml(obj.type)}</span>
          ${obj.pilot ? '<span class="pilot-tag">WCAG 2.2 AA Pilot</span>' : ""}
        </div>
        <div class="record-body">
          <div class="record-id">${escapeHtml(obj.id)} · ${obj.year}</div>
          <h3 class="record-title">${escapeHtml(obj.title)}</h3>
          <p class="record-meta">${escapeHtml(obj.contributor)}</p>
          <div class="record-footer">
            <span class="county-tag">${escapeHtml(obj.county)}</span>
            <button type="button" class="btn-secondary" style="min-height:38px;padding:6px 12px;" data-open-item="${escapeHtml(obj.id)}">
              Inspect Record
            </button>
          </div>
        </div>
      </article>
    `).join("");

    grid.querySelectorAll("[data-open-item]").forEach((btn) => {
      btn.addEventListener("click", () => {
        lastFocusedEl = btn;
        openObjectModal(btn.getAttribute("data-open-item"));
      });
    });
  }

  // --- Featured Galleries (Grid, Editorial Slideshow, Timeline) ---
  function renderGalleries() {
    const stage = document.getElementById("galleries-stage");
    document.querySelectorAll("[data-gallery-mode]").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-gallery-mode") === state.galleryMode));
    });

    if (state.galleryMode === "grid") {
      stage.innerHTML = `<div class="gallery-grid">${DATA.galleries.map((g) => {
        const cover = DATA.objects.find((o) => o.id === g.objectIds[0]);
        return `<article class="gallery-card">
          <div class="record-thumb">${renderArchivalArt(cover)}<span class="record-badge">${g.era}</span></div>
          <div class="gallery-card-body">
            <div class="eyebrow" style="margin-bottom:6px;">${escapeHtml(g.subtitle)}</div>
            <h3 style="font-size:1.15rem;margin-bottom:8px;">${escapeHtml(g.title)}</h3>
            <p style="font-size:0.92rem;color:var(--umber);margin:0 0 14px;flex:1;">${escapeHtml(g.description)}</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn-primary" data-launch-story="${g.id}">Open Editorial Story</button>
              <button type="button" class="btn-secondary" data-launch-timeline="${g.id}">Timeline View</button>
            </div>
          </div>
        </article>`;
      }).join("")}</div>`;
      stage.querySelectorAll("[data-launch-story]").forEach((b) => b.addEventListener("click", () => {
        state.activeGalleryId = b.getAttribute("data-launch-story");
        state.galleryMode = "story";
        state.storyIndex = 0;
        renderGalleries();
      }));
      stage.querySelectorAll("[data-launch-timeline]").forEach((b) => b.addEventListener("click", () => {
        state.activeGalleryId = b.getAttribute("data-launch-timeline");
        state.galleryMode = "timeline";
        renderGalleries();
      }));
      return;
    }

    const gal = DATA.galleries.find((g) => g.id === state.activeGalleryId) || DATA.galleries[0];
    const galObjects = gal.objectIds.map((id) => DATA.objects.find((o) => o.id === id)).filter(Boolean);

    if (state.galleryMode === "story") {
      const idx = Math.max(0, Math.min(state.storyIndex, galObjects.length - 1));
      const cur = galObjects[idx];
      stage.innerHTML = `
        <div style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <div>
            <div class="eyebrow" style="margin-bottom:4px;">Editorial Slideshow · ${escapeHtml(gal.title)}</div>
            <p style="margin:0;color:var(--umber);font-size:0.92rem;">Slide ${idx + 1} of ${galObjects.length} · Curated by ${escapeHtml(gal.curator)}</p>
          </div>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn-secondary" id="story-prev" ${idx === 0 ? "disabled" : ""}>← Previous</button>
            <button type="button" class="btn-primary" id="story-next" ${idx === galObjects.length - 1 ? "disabled" : ""}>Next →</button>
          </div>
        </div>
        <div class="story-stage">
          <div class="record-thumb" style="border-radius:var(--radius);border:1px solid var(--border);">${renderArchivalArt(cur)}</div>
          <div>
            <div class="record-id">${escapeHtml(cur.id)} · ${cur.year}</div>
            <h3 style="font-size:1.45rem;margin-bottom:10px;">${escapeHtml(cur.title)}</h3>
            <p style="color:var(--umber);margin-bottom:14px;">${escapeHtml(cur.summary)}</p>
            <p style="font-size:0.88rem;color:var(--umber);margin-bottom:16px;"><strong>Contributing Museum:</strong> ${escapeHtml(cur.contributor)} (${escapeHtml(cur.county)})</p>
            <button type="button" class="btn-secondary" id="story-inspect">Inspect Full Record & Citations</button>
          </div>
        </div>
      `;
      document.getElementById("story-prev")?.addEventListener("click", () => { state.storyIndex = Math.max(0, idx - 1); renderGalleries(); });
      document.getElementById("story-next")?.addEventListener("click", () => { state.storyIndex = Math.min(galObjects.length - 1, idx + 1); renderGalleries(); });
      document.getElementById("story-inspect")?.addEventListener("click", () => openObjectModal(cur.id));
      return;
    }

    // Timeline mode
    const sorted = [...galObjects].sort((a, b) => a.year - b.year);
    stage.innerHTML = `
      <div style="margin-bottom:18px;">
        <div class="eyebrow" style="margin-bottom:4px;">Chronological Exhibition Timeline</div>
        <h3 style="margin:0 0 4px;">${escapeHtml(gal.title)} (${gal.era})</h3>
        <p style="margin:0;color:var(--umber);font-size:0.92rem;">${escapeHtml(gal.description)}</p>
      </div>
      <div class="timeline-list">
        ${sorted.map((o) => `
          <article class="timeline-item">
            <div class="record-id">${o.year} · ${escapeHtml(o.id)} · ${escapeHtml(o.contributor)}</div>
            <h4 style="margin:4px 0 6px;font-size:1.08rem;">${escapeHtml(o.title)}</h4>
            <p style="margin:0 0 10px;font-size:0.92rem;color:var(--umber);">${escapeHtml(o.summary)}</p>
            <button type="button" class="btn-secondary" style="min-height:38px;padding:6px 12px;" data-tl-open="${o.id}">Open Artifact Details</button>
          </article>
        `).join("")}
      </div>
    `;
    stage.querySelectorAll("[data-tl-open]").forEach((b) => b.addEventListener("click", () => openObjectModal(b.getAttribute("data-tl-open"))));
  }

  // --- Contributors Directory & Profile View ---
  function renderContributors() {
    const container = document.getElementById("contributors-stage");
    if (state.selectedContributorId) {
      const m = state.syncSites.find((c) => c.id === state.selectedContributorId);
      if (m) {
        const objs = DATA.objects.filter((o) => o.contributorId === m.id);
        container.innerHTML = `
          <button type="button" class="btn-ghost" id="contrib-back" style="margin-bottom:12px;">← Back to All Contributing Museums</button>
          <div class="contrib-detail-banner">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;">
              <div>
                <div class="eyebrow" style="margin-bottom:6px;">${escapeHtml(m.city)}, Minnesota · ${escapeHtml(m.county)}</div>
                <h2 style="margin-bottom:8px;">${escapeHtml(m.name)}</h2>
                <p style="max-width:72ch;color:var(--umber);margin:0;">${escapeHtml(m.summary)}</p>
              </div>
              <span class="status-pill ${m.syncStatus === "healthy" ? "status-ok" : m.syncStatus === "delayed" ? "status-warn" : "status-err"}">${escapeHtml(m.wcagScore)}</span>
            </div>
            <div style="display:flex;gap:18px;flex-wrap:wrap;margin-top:16px;padding-top:14px;border-top:1px solid var(--border);font-size:0.9rem;">
              <span><strong>${m.sharedObjects.toLocaleString()}</strong> objects shared on MNCollections</span>
              <span><strong>${m.providenceObjects.toLocaleString()}</strong> total Providence catalog records</span>
              <span><strong>Last Sync:</strong> ${escapeHtml(m.lastSync)}</span>
            </div>
            <div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap;">
              <button type="button" class="btn-primary" id="contrib-search-btn">Search Only This Museum's Collection</button>
              <a class="btn-secondary" href="${m.website}" target="_blank" rel="noopener noreferrer">Visit Museum Website ↗</a>
            </div>
          </div>
          <h3 style="margin-bottom:14px;">Highlighted Holdings (${objs.length} sample records)</h3>
          <div class="records-grid">
            ${objs.map((o) => `
              <article class="record-card">
                <div class="record-thumb">${renderArchivalArt(o)}<span class="record-badge">${escapeHtml(o.type)}</span></div>
                <div class="record-body">
                  <div class="record-id">${escapeHtml(o.id)} · ${o.year}</div>
                  <h4 class="record-title">${escapeHtml(o.title)}</h4>
                  <div class="record-footer">
                    <span class="county-tag">${escapeHtml(o.county)}</span>
                    <button type="button" class="btn-secondary" style="min-height:38px;padding:6px 12px;" data-open-citem="${o.id}">Inspect</button>
                  </div>
                </div>
              </article>
            `).join("")}
          </div>
        `;
        document.getElementById("contrib-back").addEventListener("click", () => {
          state.selectedContributorId = null;
          pushUrlState();
          renderContributors();
        });
        document.getElementById("contrib-search-btn").addEventListener("click", () => {
          state.view = "explore";
          state.searchMode = "objects";
          state.contributors = new Set([m.id]);
          state.selectedContributorId = null;
          pushUrlState();
          renderAll();
        });
        container.querySelectorAll("[data-open-citem]").forEach((b) => b.addEventListener("click", () => openObjectModal(b.getAttribute("data-open-citem"))));
        return;
      }
    }

    container.innerHTML = `<div class="contrib-grid">${state.syncSites.map((c) => `
      <article class="contrib-card ${c.pilot ? "featured" : ""}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="county-tag">${escapeHtml(c.city)} · ${escapeHtml(c.county)}</span>
          <span class="status-pill ${c.pilot ? "status-ok" : c.syncStatus === "healthy" ? "status-ok" : c.syncStatus === "delayed" ? "status-warn" : "status-err"}">
            ${c.pilot ? "★ WCAG 2.2 AA Pilot" : c.syncStatus === "healthy" ? "Synced" : c.syncStatus === "delayed" ? "Sync Delayed" : "Sync Alert"}
          </span>
        </div>
        <h3 style="margin:2px 0 4px;font-size:1.1rem;">${escapeHtml(c.name)}</h3>
        <p style="font-size:0.89rem;color:var(--umber);margin:0;flex:1;">${escapeHtml(c.summary)}</p>
        <div style="font-size:0.84rem;color:var(--umber);padding-top:10px;border-top:1px solid var(--border);">
          <strong>${c.sharedObjects.toLocaleString()}</strong> public · <strong>${c.providenceObjects.toLocaleString()}</strong> Providence records
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px;">
          <button type="button" class="btn-primary" style="min-height:40px;padding:7px 14px;" data-view-contrib="${c.id}">View Contributor Page</button>
          <button type="button" class="btn-secondary" style="min-height:40px;padding:7px 14px;" data-filter-contrib="${c.id}">Filter Objects</button>
        </div>
      </article>
    `).join("")}</div>`;

    container.querySelectorAll("[data-view-contrib]").forEach((b) => b.addEventListener("click", () => {
      state.selectedContributorId = b.getAttribute("data-view-contrib");
      pushUrlState();
      renderContributors();
    }));
    container.querySelectorAll("[data-filter-contrib]").forEach((b) => b.addEventListener("click", () => {
      state.view = "explore";
      state.searchMode = "objects";
      state.contributors = new Set([b.getAttribute("data-filter-contrib")]);
      pushUrlState();
      renderAll();
    }));
  }

  // --- Data Sync Monitor (MALHM Staff Tool Demo) ---
  function renderSyncMonitor() {
    const tbody = document.getElementById("sync-table-body");
    tbody.innerHTML = state.syncSites.map((s) => {
      const cls = s.syncStatus === "healthy" ? "status-ok" : s.syncStatus === "delayed" ? "status-warn" : "status-err";
      const label = s.syncStatus === "healthy" ? "Healthy" : s.syncStatus === "delayed" ? "Delayed" : "Needs Attention";
      return `<tr>
        <td><strong>${escapeHtml(s.name)}</strong><br/><span style="font-size:0.8rem;color:var(--umber);">${escapeHtml(s.county)}</span></td>
        <td><span class="status-pill ${cls}">${label}</span></td>
        <td style="font-family:var(--mono);font-size:0.84rem;">${s.sharedObjects.toLocaleString()} / ${s.providenceObjects.toLocaleString()}</td>
        <td>${escapeHtml(s.lastSync)}<br/><span style="font-size:0.78rem;color:var(--umber);">${escapeHtml(s.syncDuration)}</span></td>
        <td><button type="button" class="btn-secondary" style="min-height:38px;padding:6px 12px;" data-resync-site="${s.id}">Force Re-Sync</button></td>
      </tr>`;
    }).join("");

    tbody.querySelectorAll("[data-resync-site]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-resync-site");
        const site = state.syncSites.find((x) => x.id === id);
        if (!site) return;
        btn.disabled = true;
        btn.textContent = "Syncing…";
        const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
        state.syncLogs.unshift(`[${now} CT] MANUAL RE-SYNC started for ${site.id} (${site.name})…`);
        renderSyncLogs();
        setTimeout(() => {
          site.syncStatus = "healthy";
          site.lastSync = "Just now";
          site.syncDuration = "11s (0 errors)";
          state.syncLogs.unshift(`[${now} CT] SYNC OK   ${site.id} — ${site.sharedObjects.toLocaleString()} public records verified, search index & XML sitemap refreshed.`);
          renderSyncMonitor();
          announce(`Force re-sync completed for ${site.name}.`);
        }, 700);
      });
    });

    renderSyncLogs();
  }

  function renderSyncLogs() {
    const logEl = document.getElementById("sync-log");
    logEl.textContent = state.syncLogs.join("\n");
  }

  // --- Object Detail Modal (Zoom, Citations, Full Metadata, WCAG Focus Trap) ---
  function openObjectModal(objectId) {
    const obj = DATA.objects.find((o) => o.id === objectId);
    if (!obj) return;
    state.activeModalObjectId = objectId;
    state.zoomLevel = 1;
    pushUrlState();

    document.getElementById("modal-id").textContent = `${obj.id} · ${obj.type}`;
    document.getElementById("modal-title").textContent = obj.title;
    document.getElementById("modal-zoom-inner").innerHTML = renderArchivalArt(obj);
    document.getElementById("modal-zoom-inner").style.transform = "scale(1)";
    document.getElementById("modal-alt-text").textContent = obj.altText;
    document.getElementById("modal-summary").textContent = obj.summary;

    renderModalMetadata(obj);

    renderCitation(obj);
    const backdrop = document.getElementById("object-modal");
    backdrop.classList.add("open");
    backdrop.setAttribute("aria-hidden", "false");
    document.getElementById("modal-close-btn").focus();
  }

  function closeObjectModal() {
    const backdrop = document.getElementById("object-modal");
    backdrop.classList.remove("open");
    backdrop.setAttribute("aria-hidden", "true");
    state.activeModalObjectId = null;
    pushUrlState();
    if (lastFocusedEl) lastFocusedEl.focus();
  }

  function renderCitation(obj) {
    const url = `https://mncollections.org/Detail/objects/${obj.id}`;
    let text = "";
    if (state.citationFormat === "chicago") {
      text = `${obj.creator}. "${obj.title}." ${obj.year}. ${obj.contributor}, Accession ${obj.id}. MNCollections.org. ${url}.`;
    } else if (state.citationFormat === "mla") {
      text = `${obj.creator}. ${obj.title}. ${obj.year}. ${obj.contributor}, MNCollections.org, ${url}.`;
    } else if (state.citationFormat === "apa") {
      text = `${obj.creator}. (${obj.year}). ${obj.title} [${obj.type}]. ${obj.contributor}. ${url}`;
    } else {
      text = `@misc{${obj.id.replace(/\./g, "_")}, title={${obj.title}}, author={${obj.creator}}, year={${obj.year}}, institution={${obj.contributor}}, url={${url}}}`;
    }
    document.getElementById("citation-output").textContent = text;
    document.querySelectorAll("[data-cite-fmt]").forEach((b) => {
      b.setAttribute("aria-selected", String(b.getAttribute("data-cite-fmt") === state.citationFormat));
    });
  }

  function announce(msg) {
    const region = document.getElementById("live-region");
    if (region) region.textContent = msg;
  }

  function clearAllFilters() {
    state.query = "";
    state.counties.clear();
    state.contributors.clear();
    state.decades.clear();
    state.types.clear();
    state.advAccession = "";
    state.advYearFrom = "";
    state.advYearTo = "";
    state.advRights = "";
    state.advHighResOnly = false;
    state.advPilotOnly = false;
    ["hero-search-input", "adv-accession", "adv-year-from", "adv-year-to", "adv-rights"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = "";
    });
    pushUrlState();
    renderAll();
    announce("All search filters cleared.");
  }

  // --- Top-Level View Switching ---
  function renderAll() {
    document.querySelectorAll(".view-section").forEach((sec) => {
      sec.classList.toggle("active", sec.id === "view-" + state.view);
    });
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      if (btn.getAttribute("data-nav") === state.view) {
        btn.setAttribute("aria-current", "page");
      } else {
        btn.removeAttribute("aria-current");
      }
    });

    if (state.view === "explore") renderExplore();
    if (state.view === "galleries") renderGalleries();
    if (state.view === "contributors") renderContributors();
    if (state.view === "sync") renderSyncMonitor();

    if (state.activeModalObjectId) {
      const backdrop = document.getElementById("object-modal");
      if (!backdrop.classList.contains("open")) openObjectModal(state.activeModalObjectId);
    } else {
      document.getElementById("object-modal").classList.remove("open");
    }
  }

  // --- Event Listeners ---
  document.addEventListener("DOMContentLoaded", () => {
    // Navigation
    document.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.view = btn.getAttribute("data-nav");
        state.selectedContributorId = null;
        pushUrlState();
        renderAll();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    // Mobile menu
    const mobileMenuBtn = document.getElementById("mobile-menu-btn");
    const mainNav = document.getElementById("main-nav");
    const setMobileMenu = (open) => {
      if (!mobileMenuBtn || !mainNav) return;
      mainNav.classList.toggle("open", open);
      mobileMenuBtn.setAttribute("aria-expanded", String(open));
      const lbl = mobileMenuBtn.querySelector(".mobile-menu-label");
      if (lbl) lbl.textContent = open ? "Close" : "Menu";
    };
    if (mobileMenuBtn && mainNav) {
      mobileMenuBtn.addEventListener("click", () => {
        setMobileMenu(mobileMenuBtn.getAttribute("aria-expanded") !== "true");
      });
      mainNav.querySelectorAll(".nav-btn").forEach((b) => b.addEventListener("click", () => setMobileMenu(false)));
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && mainNav.classList.contains("open")) {
          setMobileMenu(false);
          mobileMenuBtn.focus();
        }
      });
      window.addEventListener("resize", () => {
        if (window.innerWidth > 960) setMobileMenu(false);
      });
    }

    // Search form
    document.getElementById("hero-search-form").addEventListener("submit", (e) => {
      e.preventDefault();
      state.query = document.getElementById("hero-search-input").value;
      state.searchMode = document.getElementById("hero-search-mode").value;
      state.view = "explore";
      pushUrlState();
      renderAll();
    });

    document.getElementById("hero-search-mode").addEventListener("change", (e) => {
      state.searchMode = e.target.value;
      if (state.view === "explore") {
        pushUrlState();
        renderExplore();
      }
    });

    // Quick search chips
    document.querySelectorAll("[data-quick-query]").forEach((chip) => {
      chip.addEventListener("click", () => {
        state.view = "explore";
        state.searchMode = "objects";
        const pilot = chip.getAttribute("data-quick-pilot");
        if (pilot === "1") {
          state.query = "";
          state.advPilotOnly = true;
        } else {
          state.advPilotOnly = false;
          state.query = chip.getAttribute("data-quick-query");
        }
        pushUrlState();
        renderAll();
      });
    });

    // Advanced Search Toggle
    const advBtn = document.getElementById("toggle-adv-btn");
    const advPanel = document.getElementById("adv-panel");
    advBtn.addEventListener("click", () => {
      const hidden = advPanel.hasAttribute("hidden");
      if (hidden) advPanel.removeAttribute("hidden");
      else advPanel.setAttribute("hidden", "");
      advBtn.setAttribute("aria-expanded", String(hidden));
    });

    document.getElementById("apply-adv-btn").addEventListener("click", () => {
      state.advAccession = document.getElementById("adv-accession").value;
      state.advYearFrom = document.getElementById("adv-year-from").value;
      state.advYearTo = document.getElementById("adv-year-to").value;
      state.advRights = document.getElementById("adv-rights").value;
      state.advHighResOnly = document.getElementById("adv-highres").checked;
      state.advPilotOnly = document.getElementById("adv-pilot").checked;
      pushUrlState();
      renderExplore();
      announce("Advanced search filters applied.");
    });

    // Facet delegation
    document.getElementById("facet-sidebar").addEventListener("change", (e) => {
      const input = e.target;
      if (input.tagName !== "INPUT") return;
      const facet = input.getAttribute("data-facet");
      const val = input.value;
      const map = {
        "facet-counties": state.counties,
        "facet-contributors": state.contributors,
        "facet-decades": state.decades,
        "facet-types": state.types
      };
      const set = map[facet];
      if (!set) return;
      if (input.checked) set.add(val);
      else set.delete(val);
      pushUrlState();
      renderExplore();
    });

    document.getElementById("clear-facets-btn").addEventListener("click", clearAllFilters);

    // Sort & Layout
    document.getElementById("sort-select").addEventListener("change", (e) => {
      state.sort = e.target.value;
      renderExplore();
    });
    document.querySelectorAll("[data-layout]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.layout = btn.getAttribute("data-layout");
        document.querySelectorAll("[data-layout]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        renderExplore();
      });
    });

    // Gallery Modes
    document.querySelectorAll("[data-gallery-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.galleryMode = btn.getAttribute("data-gallery-mode");
        renderGalleries();
      });
    });

    // Force Re-Sync Selected Record IDs Form
    document.getElementById("resync-records-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("resync-record-ids");
      const ids = input.value.trim();
      if (!ids) return;
      const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
      state.syncLogs.unshift(`[${now} CT] RECORD RE-SYNC OK — Forced re-index & media refresh for: ${ids}`);
      renderSyncLogs();
      input.value = "";
      announce(`Forced re-sync completed for records: ${ids}`);
    });

    // Modal controls
    document.getElementById("modal-close-btn").addEventListener("click", closeObjectModal);
    document.getElementById("object-modal").addEventListener("click", (e) => {
      if (e.target.id === "object-modal") closeObjectModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && state.activeModalObjectId) closeObjectModal();
    });

    document.getElementById("zoom-in").addEventListener("click", () => {
      state.zoomLevel = Math.min(2.2, +(state.zoomLevel + 0.3).toFixed(1));
      document.getElementById("modal-zoom-inner").style.transform = `scale(${state.zoomLevel})`;
    });
    document.getElementById("zoom-out").addEventListener("click", () => {
      state.zoomLevel = Math.max(1, +(state.zoomLevel - 0.3).toFixed(1));
      document.getElementById("modal-zoom-inner").style.transform = `scale(${state.zoomLevel})`;
    });
    document.getElementById("zoom-reset").addEventListener("click", () => {
      state.zoomLevel = 1;
      document.getElementById("modal-zoom-inner").style.transform = "scale(1)";
    });

    document.querySelectorAll("[data-cite-fmt]").forEach((b) => {
      b.addEventListener("click", () => {
        state.citationFormat = b.getAttribute("data-cite-fmt");
        const obj = DATA.objects.find((o) => o.id === state.activeModalObjectId);
        if (obj) renderCitation(obj);
      });
    });

    document.getElementById("copy-citation-btn").addEventListener("click", () => {
      const txt = document.getElementById("citation-output").textContent;
      navigator.clipboard?.writeText(txt).catch(() => {});
      const btn = document.getElementById("copy-citation-btn");
      btn.textContent = "Copied ✓";
      setTimeout(() => { btn.textContent = "Copy Citation"; }, 1800);
    });

    // Init from URL hash
    readUrlState();
    renderAll();
  });

  function renderModalMetadata(obj) {
    const dl = document.getElementById("modal-meta-dl");
    if (!dl || !obj) return;
    document.querySelectorAll("[data-meta-schema]").forEach((b) => {
      const active = b.getAttribute("data-meta-schema") === state.metaSchema;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", String(active));
    });
    if (state.metaSchema === "dc") {
      dl.innerHTML = `
        <dt>dc:identifier</dt><dd style="font-family:var(--mono);">${escapeHtml(obj.id)}</dd>
        <dt>dc:title</dt><dd>${escapeHtml(obj.title)}</dd>
        <dt>dc:creator</dt><dd>${escapeHtml(obj.creator)}</dd>
        <dt>dc:date</dt><dd>${obj.year} (${escapeHtml(obj.decade)})</dd>
        <dt>dc:type</dt><dd>${escapeHtml(obj.type)}</dd>
        <dt>dc:format</dt><dd>${escapeHtml(obj.medium)} · ${escapeHtml(obj.dimensions)}</dd>
        <dt>dc:coverage</dt><dd>${escapeHtml(obj.county)}, Minnesota</dd>
        <dt>dc:publisher</dt><dd>${escapeHtml(obj.contributor)} via MALHM MNCollections</dd>
        <dt>dc:rights</dt><dd>${escapeHtml(obj.rights)}</dd>
        <dt>dc:source</dt><dd>${escapeHtml(obj.provenance)}</dd>
      `;
    } else if (state.metaSchema === "ca") {
      dl.innerHTML = `
        <dt>ca_objects.idno</dt><dd style="font-family:var(--mono);">${escapeHtml(obj.id)}</dd>
        <dt>ca_objects.preferred_labels</dt><dd>${escapeHtml(obj.title)}</dd>
        <dt>ca_objects.type_id</dt><dd>${escapeHtml(obj.type)}</dd>
        <dt>ca_entities.creator</dt><dd>${escapeHtml(obj.creator)}</dd>
        <dt>ca_objects.date_created</dt><dd>${obj.year}</dd>
        <dt>ca_objects.work_medium</dt><dd>${escapeHtml(obj.medium)}</dd>
        <dt>ca_objects.dimensions</dt><dd>${escapeHtml(obj.dimensions)}</dd>
        <dt>ca_collections.institution</dt><dd>${escapeHtml(obj.contributor)}</dd>
        <dt>ca_places.county</dt><dd>${escapeHtml(obj.county)}</dd>
        <dt>ca_objects.provenance</dt><dd>${escapeHtml(obj.provenance)}</dd>
        <dt>ca_objects.rights_statement</dt><dd>${escapeHtml(obj.rights)}</dd>
      `;
    } else {
      dl.innerHTML = `
        <dt>Accession ID</dt><dd style="font-family:var(--mono);">${escapeHtml(obj.id)}</dd>
        <dt>Contributing Society</dt><dd>${escapeHtml(obj.contributor)}</dd>
        <dt>Minnesota County</dt><dd>${escapeHtml(obj.county)}</dd>
        <dt>Date</dt><dd>${obj.year} (${escapeHtml(obj.decade)})</dd>
        <dt>Creator / Entity</dt><dd>${escapeHtml(obj.creator)}</dd>
        <dt>Medium</dt><dd>${escapeHtml(obj.medium)}</dd>
        <dt>Dimensions</dt><dd>${escapeHtml(obj.dimensions)}</dd>
        <dt>Provenance</dt><dd>${escapeHtml(obj.provenance)}</dd>
        <dt>Rights Statement</dt><dd>${escapeHtml(obj.rights)}</dd>
      `;
    }
  }

  document.querySelectorAll("[data-meta-schema]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.metaSchema = btn.getAttribute("data-meta-schema");
      const obj = DATA.objects.find((o) => o.id === state.activeModalObjectId);
      if (obj) renderModalMetadata(obj);
    });
  });

  function triggerDownload(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  const dlCiteBtn = document.getElementById("download-citation-btn");
  if (dlCiteBtn) {
    dlCiteBtn.addEventListener("click", () => {
      const obj = DATA.objects.find((o) => o.id === state.activeModalObjectId);
      if (!obj) return;
      const text = document.getElementById("citation-output").textContent || "";
      triggerDownload(`mncollections-${obj.id.replace(/[^a-zA-Z0-9_-]/g, "_")}-citation.txt`, text + "\n", "text/plain;charset=utf-8");
    });
  }

  const dlJsonBtn = document.getElementById("download-json-btn");
  if (dlJsonBtn) {
    dlJsonBtn.addEventListener("click", () => {
      const obj = DATA.objects.find((o) => o.id === state.activeModalObjectId);
      if (!obj) return;
      const payload = {
        schema: ["DublinCore-1.1", "CollectiveAccess-Providence"],
        note: "Illustrative MNCollections.org archival record exported from DynamicDuo LLC prototype",
        dublinCore: {
          "dc:identifier": obj.id,
          "dc:title": obj.title,
          "dc:creator": obj.creator,
          "dc:date": String(obj.year),
          "dc:type": obj.type,
          "dc:format": obj.medium,
          "dc:coverage": obj.county + ", Minnesota",
          "dc:publisher": obj.contributor,
          "dc:rights": obj.rights,
          "dc:description": obj.summary
        },
        collectiveAccess: {
          "ca_objects.idno": obj.id,
          "ca_objects.preferred_labels": obj.title,
          "ca_entities.creator": obj.creator,
          "ca_objects.dimensions": obj.dimensions,
          "ca_objects.provenance": obj.provenance,
          "ca_collections.contributing_institution": obj.contributor,
          "ca_places.county": obj.county
        }
      };
      triggerDownload(`mncollections-${obj.id.replace(/[^a-zA-Z0-9_-]/g, "_")}-metadata.json`, JSON.stringify(payload, null, 2), "application/json;charset=utf-8");
    });
  }

  // Persistent WCAG 2.1 AA Toolbar
  document.querySelectorAll("[data-a11y-font]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.documentElement.setAttribute("data-a11y-font", btn.dataset.a11yFont);
      document.querySelectorAll("[data-a11y-font]").forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-pressed", String(active));
      });
    });
  });
  function wireMnToggle(id, cls) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("click", () => {
      const on = document.documentElement.classList.toggle(cls);
      el.setAttribute("aria-pressed", String(on));
    });
  }
  wireMnToggle("a11y-contrast", "a11y-high-contrast");
  wireMnToggle("a11y-focus", "a11y-enhanced-focus");
  wireMnToggle("a11y-motion", "a11y-reduce-motion");
  const mnReset = document.getElementById("a11y-reset");
  if (mnReset) {
    mnReset.addEventListener("click", () => {
      document.documentElement.removeAttribute("data-a11y-font");
      document.documentElement.classList.remove("a11y-high-contrast", "a11y-enhanced-focus", "a11y-reduce-motion");
      document.querySelectorAll("[data-a11y-font]").forEach((b) => {
        const active = b.dataset.a11yFont === "100";
        b.classList.toggle("active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      ["a11y-contrast", "a11y-focus", "a11y-motion"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.setAttribute("aria-pressed", "false");
      });
    });
  }

})();


// --- Quality-bar polish: keyboard tabs, accessible form validation, dialog focus trap ---
(function initRfpQualityPolish() {
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tablist"] [role="tab"]'));
  tabs.forEach(function (tab, idx) {
    tab.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight') next = tabs[(idx + 1) % tabs.length];
      else if (e.key === 'ArrowLeft') next = tabs[(idx - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') next = tabs[0];
      else if (e.key === 'End') next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); next.click(); next.focus(); }
    });
  });

  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  document.querySelectorAll('form').forEach(function (form) {
    if (form.querySelector('[required]') && !form.hasAttribute('data-qb-bound')) {
      form.setAttribute('novalidate', '');
      form.setAttribute('data-qb-bound', '1');
      var sum = document.createElement('div');
      sum.className = 'form-error-summary';
      sum.setAttribute('role', 'alert');
      sum.setAttribute('tabindex', '-1');
      sum.hidden = true;
      form.insertBefore(sum, form.firstChild);
      form.addEventListener('submit', function (e) {
        var isEs = document.documentElement.lang === 'es';
        var req = Array.prototype.slice.call(form.querySelectorAll('[required]'));
        var errs = [];
        form.querySelectorAll('.field-error-msg').forEach(function (el) { el.remove(); });
        req.forEach(function (field) {
          field.removeAttribute('aria-invalid');
          var val = (field.value || '').trim();
          var invalid = !val || (field.type === 'email' && !emailRe.test(val));
          if (invalid) {
            field.setAttribute('aria-invalid', 'true');
            var errId = (field.id || 'f') + '-err';
            var lbl = field.id ? form.querySelector('label[for="' + field.id + '"]') : null;
            var name = lbl ? lbl.textContent.replace(/\*/g, '').trim() : (field.name || (isEs ? 'Este campo' : 'This field'));
            var msg = isEs ? (name + ' es obligatorio.') : (name + ' is required.');
            var sp = document.createElement('span');
            sp.id = errId; sp.className = 'field-error-msg'; sp.textContent = msg;
            field.setAttribute('aria-describedby', errId);
            field.insertAdjacentElement('afterend', sp);
            errs.push({ id: field.id, msg: msg });
          }
        });
        if (errs.length) {
          e.preventDefault(); e.stopImmediatePropagation();
          var head = isEs ? ('Por favor complete ' + errs.length + ' campo(s) obligatorio(s):') : ('Please fix ' + errs.length + ' required field(s):');
          sum.innerHTML = '<strong>' + head + '</strong><ul>' + errs.map(function (er) { return '<li><a href="#' + er.id + '">' + er.msg + '</a></li>'; }).join('') + '</ul>';
          sum.hidden = false; sum.focus();
        } else { sum.hidden = true; sum.innerHTML = ''; }
      }, true);
    }
  });

  document.addEventListener('keydown', function (e) {
    var dlg = document.querySelector('[role="dialog"]:not([hidden])');
    if (!dlg || getComputedStyle(dlg).display === 'none') return;
    if (e.key === 'Tab') {
      var focusables = Array.prototype.slice.call(dlg.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'))
        .filter(function (el) { return el.offsetParent !== null; });
      if (!focusables.length) return;
      var first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();
