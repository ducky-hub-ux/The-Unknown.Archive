/* =========================================================
   THE UNKNOWN ARCHIVE — CLIENT-SIDE FILTER & UI SCRIPT
   Lightweight vanilla JavaScript (no external dependencies)
   ========================================================= */

const archiveState = {
  category: "all",
  tier: "all",
  query: "",
  activeNav: "all"
};

document.addEventListener("DOMContentLoaded", function () {
  updateCategoryCounts();
  applyArchiveFilters();
});

function updateCategoryCounts() {
  const entries = document.querySelectorAll(".case-entry");
  const counts = {
    all: entries.length,
    "Case File": 0,
    "Hidden History": 0,
    "Theory": 0,
    "Internet Mystery": 0
  };

  entries.forEach(function (entry) {
    const cat = entry.getAttribute("data-category");
    if (Object.prototype.hasOwnProperty.call(counts, cat)) {
      counts[cat] += 1;
    }
  });

  Object.keys(counts).forEach(function (key) {
    const badge = document.getElementById("count-" + key);
    if (badge) {
      badge.textContent = String(counts[key]).padStart(2, "0");
    }
  });
}

function setActiveNavButton(navKey) {
  archiveState.activeNav = navKey;
  const navButtons = document.querySelectorAll(".nav-btn");
  navButtons.forEach(function (btn) {
    btn.classList.toggle("active", btn.getAttribute("data-nav") === navKey);
  });
}

function selectNav(target, clickedBtn) {
  if (target === "all") {
    resetAllFilters();
    setActiveNavButton("all");
    return;
  }

  if (target === "iceberg") {
    setActiveNavButton("iceberg");
    const icebergPanel = document.getElementById("iceberg-panel");
    if (icebergPanel) {
      icebergPanel.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    return;
  }

  // Category navigation item
  archiveState.category = target;
  setActiveNavButton(target);
  syncCategoryButtons();
  applyArchiveFilters();

  const caseSection = document.getElementById("case-files");
  if (caseSection && clickedBtn) {
    caseSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function selectCategory(category) {
  archiveState.category = category;
  setActiveNavButton(category === "all" ? "all" : category);
  syncCategoryButtons();
  applyArchiveFilters();
}

function selectIcebergTier(tier) {
  // Clicking the same selected tier again returns to all tiers for easy toggling
  if (archiveState.tier === tier && tier !== "all") {
    archiveState.tier = "all";
  } else {
    archiveState.tier = tier;
  }
  syncIcebergButtons();
  applyArchiveFilters();
}

function handleSearchInput() {
  const inputEl = document.getElementById("archiveSearch");
  archiveState.query = inputEl ? inputEl.value.trim().toLowerCase() : "";
  applyArchiveFilters();
}

function resetAllFilters() {
  archiveState.category = "all";
  archiveState.tier = "all";
  archiveState.query = "";
  archiveState.activeNav = "all";

  const inputEl = document.getElementById("archiveSearch");
  if (inputEl) {
    inputEl.value = "";
  }

  setActiveNavButton("all");
  syncCategoryButtons();
  syncIcebergButtons();
  applyArchiveFilters();
}

function syncCategoryButtons() {
  const catButtons = document.querySelectorAll(".cat-btn");
  catButtons.forEach(function (btn) {
    const isMatch = btn.getAttribute("data-category") === archiveState.category;
    btn.classList.toggle("active-filter", isMatch);
  });
}

function syncIcebergButtons() {
  const tierButtons = document.querySelectorAll(".iceberg-tier");
  tierButtons.forEach(function (btn) {
    const isMatch =
      archiveState.tier !== "all" && btn.getAttribute("data-tier") === archiveState.tier;
    btn.classList.toggle("active-tier", isMatch);
  });
}

function applyArchiveFilters() {
  const entries = document.querySelectorAll(".case-entry");
  const noResultsBox = document.getElementById("noResultsBox");
  let visibleCount = 0;

  entries.forEach(function (entry) {
    const entryCategory = (entry.getAttribute("data-category") || "").toLowerCase();
    const entryTier = (entry.getAttribute("data-tier") || "").toLowerCase();
    const entryText = entry.innerText.toLowerCase();

    const matchesCategory =
      archiveState.category === "all" ||
      entryCategory === archiveState.category.toLowerCase();

    const matchesTier =
      archiveState.tier === "all" ||
      entryTier === archiveState.tier.toLowerCase();

    const matchesQuery =
      archiveState.query === "" || entryText.indexOf(archiveState.query) !== -1;

    const showCard = matchesCategory && matchesTier && matchesQuery;
    entry.style.display = showCard ? "block" : "none";

    if (showCard) {
      visibleCount += 1;
    }
  });

  if (noResultsBox) {
    noResultsBox.style.display = visibleCount === 0 ? "block" : "none";
  }

  updateStatusBar(visibleCount);
}

function updateStatusBar(visibleCount) {
  const labelEl = document.getElementById("activeFilterLabel");
  if (!labelEl) return;

  const parts = [];

  if (archiveState.category !== "all") {
    parts.push("SECTION: " + archiveState.category.toUpperCase());
  }
  if (archiveState.tier !== "all") {
    parts.push("ICEBERG: " + archiveState.tier.toUpperCase());
  }
  if (archiveState.query !== "") {
    parts.push('SEARCH: "' + archiveState.query.toUpperCase() + '"');
  }

  if (parts.length === 0) {
    labelEl.textContent = "SHOWING: ALL ARCHIVE RECORDS (" + visibleCount + ")";
  } else {
    labelEl.textContent = parts.join(" // ") + " (" + visibleCount + " FOUND)";
  }
}

function toggleBriefing(btn) {
  const card = btn.closest(".case-entry");
  if (!card) return;

  const drawer = card.querySelector(".case-briefing");
  if (!drawer) return;

  const isOpen = drawer.classList.toggle("open");
  btn.textContent = isOpen ? "CLOSE BRIEFING «" : "OPEN BRIEFING »";
}
