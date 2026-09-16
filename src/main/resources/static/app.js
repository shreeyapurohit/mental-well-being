(() => {
  "use strict";

  const API = {
    log: "/api/entries",
    entries: "/api/entries",
    entry: (id) => `/api/entries/${encodeURIComponent(id)}`,
  };
  const THEME_KEY = "mindtrack-theme";

  const ENERGY_LABELS = {
    1: "Very Low",
    2: "Low",
    3: "Moderate",
    4: "Good",
    5: "High",
  };

  const MOOD_META = {
    happy: { label: "Happy", emoji: "😄" },
    calm: { label: "Calm", emoji: "😌" },
    okay: { label: "Okay", emoji: "🙂" },
    tired: { label: "Tired", emoji: "😴" },
    sad: { label: "Sad", emoji: "😔" },
    anxious: { label: "Anxious", emoji: "😟" },
    angry: { label: "Frustrated", emoji: "😤" },
    overwhelmed: { label: "Overwhelmed", emoji: "😵" },
  };

  const form = document.getElementById("moodForm");
  const dateInput = document.getElementById("entryDateTime");
  const energyInput = document.getElementById("energyLevel");
  const energyLabel = document.getElementById("energyLabel");
  const noteInput = document.getElementById("journalNote");
  const formError = document.getElementById("formError");
  const submitBtn = document.getElementById("submitBtn");
  const moodButtons = [...document.querySelectorAll(".mood-card")];
  const insightSection = document.getElementById("insightSection");
  const insightCard = document.getElementById("insightCard");
  const insightTitle = document.getElementById("insightTitle");
  const insightMood = document.getElementById("insightMood");
  const insightAffirmation = document.getElementById("insightAffirmation");
  const insightTechnique = document.getElementById("insightTechnique");
  const historyList = document.getElementById("historyList");
  const moodFilter = document.getElementById("moodFilter");
  const themeToggle = document.getElementById("themeToggle");
  const toastRegion = document.getElementById("toastRegion");

  let selectedMood = null;
  let cachedEntries = [];

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function nowLocalValue() {
    const d = new Date();
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function showToast(message, type = "success") {
    const toast = document.createElement("p");
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    toastRegion.append(toast);
    window.setTimeout(() => toast.remove(), 3200);
  }

  async function readError(response) {
    try {
      const body = await response.json();
      return body.message || body.error || response.statusText;
    } catch {
      return response.statusText;
    }
  }

  function updateEnergyUI() {
    const value = Number(energyInput.value);
    const label = ENERGY_LABELS[value];
    energyLabel.textContent = label;
    energyInput.setAttribute("aria-valuenow", String(value));
    energyInput.setAttribute("aria-valuetext", label);
  }

  function setMood(mood, { focus = false } = {}) {
    selectedMood = mood;
    moodButtons.forEach((btn) => {
      const isActive = btn.dataset.mood === mood;
      btn.setAttribute("aria-checked", String(isActive));
      btn.tabIndex = isActive ? 0 : -1;
      if (isActive && focus) btn.focus();
    });
  }

  function initMoodRovingTabindex() {
    moodButtons.forEach((btn, index) => {
      btn.tabIndex = index === 0 ? 0 : -1;
      btn.addEventListener("click", () => setMood(btn.dataset.mood));
      btn.addEventListener("keydown", (event) => {
        const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"];
        if (!keys.includes(event.key)) return;
        event.preventDefault();
        const i = moodButtons.indexOf(btn);
        let next = i;
        if (event.key === "ArrowRight" || event.key === "ArrowDown") {
          next = (i + 1) % moodButtons.length;
        } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
          next = (i - 1 + moodButtons.length) % moodButtons.length;
        } else if (event.key === "Home") {
          next = 0;
        } else {
          next = moodButtons.length - 1;
        }
        setMood(moodButtons[next].dataset.mood, { focus: true });
      });
    });
  }

  function renderInsight({ entry, affirmation, exercise, energyLevel }) {
    const mood = entry.mood;
    const meta = MOOD_META[mood] || { label: mood, emoji: "" };
    insightTitle.textContent = "Your well-being moment";
    insightMood.textContent = `${meta.emoji} ${meta.label} · Energy ${energyLevel}/5 (${ENERGY_LABELS[energyLevel] || ""})`;
    insightAffirmation.textContent = affirmation;
    const exerciseText = exercise?.text
      ? `${exercise.title ? exercise.title + " — " : ""}${exercise.text}`
      : "";
    insightTechnique.textContent = exerciseText;
    insightSection.hidden = false;
    insightCard.classList.remove("insight-card");
    void insightCard.offsetWidth;
    insightCard.classList.add("insight-card");
    insightSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function formatDisplayDate(value) {
    const date = new Date(typeof value === "number" ? value : value);
    if (Number.isNaN(date.getTime())) return String(value);
    return date.toLocaleString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  }

  function paintHistory() {
    const filter = moodFilter.value;
    const entries = cachedEntries.filter((entry) => filter === "all" || entry.mood === filter);

    historyList.replaceChildren();

    if (!entries.length) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent =
        filter === "all"
          ? "No entries yet. Your first check-in will live here."
          : "No entries match this mood filter.";
      historyList.append(empty);
      return;
    }

    entries.forEach((entry) => {
      const meta = MOOD_META[entry.mood] || { label: entry.mood, emoji: "" };
      const card = document.createElement("article");
      card.className = "history-card";
      card.setAttribute("aria-label", `${meta.label} entry from ${formatDisplayDate(entry.created_at)}`);

      const metaRow = document.createElement("div");
      metaRow.className = "history-meta";

      const badge = document.createElement("span");
      badge.className = "date-badge";
      badge.textContent = formatDisplayDate(entry.created_at);

      const moodEl = document.createElement("strong");
      moodEl.textContent = `${meta.emoji} ${meta.label}`;

      metaRow.append(badge, moodEl);
      card.append(metaRow);

      if (entry.note) {
        const note = document.createElement("p");
        note.className = "history-note";
        note.textContent = entry.note;
        card.append(note);
      }

      const del = document.createElement("button");
      del.type = "button";
      del.className = "delete-btn";
      del.setAttribute("aria-label", `Delete ${meta.label} entry from ${formatDisplayDate(entry.created_at)}`);
      del.textContent = "Delete entry";
      del.addEventListener("click", () => deleteEntry(entry.id));
      card.append(del);
      historyList.append(card);
    });
  }

  async function loadHistory() {
    const response = await fetch(API.entries);
    if (!response.ok) {
      throw new Error(await readError(response));
    }
    cachedEntries = await response.json();
    paintHistory();
  }

  async function deleteEntry(id) {
    const response = await fetch(API.entry(id), { method: "DELETE" });
    if (!response.ok && response.status !== 204) {
      showToast(await readError(response), "error");
      return;
    }
    showToast("Entry deleted.");
    await loadHistory();
  }

  function applyTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    themeToggle.setAttribute("aria-pressed", String(isDark));
    themeToggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
    themeToggle.querySelector(".theme-icon").textContent = isDark ? "☀️" : "🌙";
    themeToggle.querySelector(".theme-label").textContent = isDark ? "Light mode" : "Dark mode";
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(saved || (prefersDark ? "dark" : "light"));
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    formError.hidden = true;
    formError.textContent = "";

    if (!selectedMood) {
      formError.hidden = false;
      formError.textContent = "Please choose a mood card before saving.";
      moodButtons[0].focus();
      return;
    }

    if (!dateInput.value) {
      formError.hidden = false;
      formError.textContent = "Please add a date and time for this check-in.";
      dateInput.focus();
      return;
    }

    submitBtn.classList.add("is-saving");
    submitBtn.disabled = true;

    try {
      const energyLevel = Number(energyInput.value);
      const response = await fetch(API.log, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mood: selectedMood,
          note: noteInput.value.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error(await readError(response));
      }

      const payload = await response.json();
      renderInsight({ ...payload, energyLevel });
      showToast("Insight saved to your journal.");
      noteInput.value = "";
      dateInput.value = nowLocalValue();
      await loadHistory();
    } catch (error) {
      formError.hidden = false;
      formError.textContent = error.message || "Could not reach the journal API.";
      showToast("Could not save this check-in.", "error");
    } finally {
      submitBtn.disabled = false;
      window.setTimeout(() => submitBtn.classList.remove("is-saving"), 700);
    }
  });

  energyInput.addEventListener("input", updateEnergyUI);
  moodFilter.addEventListener("change", paintHistory);
  themeToggle.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    localStorage.setItem(THEME_KEY, next);
    applyTheme(next);
  });

  dateInput.value = nowLocalValue();
  updateEnergyUI();
  initMoodRovingTabindex();
  initTheme();
  loadHistory().catch((error) => {
    showToast(error.message || "Could not load journal history.", "error");
  });
})();
