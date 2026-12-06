(() => {
  "use strict";

  if (sessionStorage.getItem("mindtrack-demo-session") !== "active") {
    window.location.replace("index.html");
    return;
  }

  const API = {
    log: "api/entries",
    entries: "api/entries",
    entry: (id) => `api/entries/${encodeURIComponent(id)}`,
  };
  const THEME_KEY = "mindtrack-theme";
  const LOCAL_ENTRIES_KEY = "mindtrack-journal-entries";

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
  const signOutButton = document.getElementById("signOutButton");
  const toastRegion = document.getElementById("toastRegion");

  let selectedMood = null;
  let cachedEntries = [];
  let apiAvailable = window.location.hostname.endsWith(".github.io") ? false : null;

  const signedInEmail = sessionStorage.getItem("mindtrack-demo-email");
  document.getElementById("accountLabel").textContent = signedInEmail
    ? `Signed in · ${signedInEmail}`
    : "Signed in";
  signOutButton.addEventListener("click", () => {
    sessionStorage.removeItem("mindtrack-demo-session");
    sessionStorage.removeItem("mindtrack-demo-email");
    window.location.replace("index.html");
  });

  const localInsights = {
    happy: ["Your joy is worth celebrating.", "Let this good moment remind you how far you have come."],
    calm: ["You do not need to rush this feeling.", "You deserve moments of peace and rest."],
    okay: ["Showing up for yourself is enough for today.", "Steady steps count, even when they feel small."],
    tired: ["Rest is something you need, not something you have to earn.", "It is okay to slow down and take care of yourself."],
    sad: ["You do not have to figure everything out today.", "One small, kind step is enough for now."],
    anxious: ["Take this one breath and one moment at a time.", "You have made it through difficult moments before."],
    angry: ["Your feelings are valid; give yourself a moment before responding.", "You can protect your peace one choice at a time."],
    overwhelmed: ["You do not have to do everything at once.", "Choose one small next step and let the rest wait."],
  };

  const localExercises = {
    happy: { title: "Keep the moment", text: "Write down one thing that made today feel good." },
    calm: { title: "A calming breath", text: "Breathe in slowly, then breathe out a little longer. Repeat a few times." },
    okay: { title: "A tiny check-in", text: "Ask yourself what would help you feel cared for in this moment." },
    tired: { title: "A gentle pause", text: "Relax your shoulders and take a few slow breaths before your next task." },
    sad: { title: "Name the feeling", text: "Give yourself a quiet moment to put a few words to what you are feeling." },
    anxious: { title: "Ground in the present", text: "Notice five things you can see, then take one slow breath." },
    angry: { title: "Make space", text: "Pause, step away if you can, and let your breathing settle before deciding what to do." },
    overwhelmed: { title: "One thing at a time", text: "Write down what is on your mind, then choose just one small next step." },
  };

  function readLocalEntries() {
    const stored = localStorage.getItem(LOCAL_ENTRIES_KEY);
    if (!stored) return [];
    const entries = JSON.parse(stored);
    if (!Array.isArray(entries)) {
      throw new Error("Saved journal data is invalid.");
    }
    return entries;
  }

  function saveLocalEntry(mood, note) {
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      mood,
      note: note || null,
      created_at: Date.now(),
    };
    const entries = [entry, ...readLocalEntries()];
    localStorage.setItem(LOCAL_ENTRIES_KEY, JSON.stringify(entries));
    const affirmations = localInsights[mood];
    return {
      entry,
      affirmation: affirmations[Math.floor(Math.random() * affirmations.length)],
      exercise: localExercises[mood],
    };
  }

  function showLocalStorageHint() {
    const hint = document.getElementById("storageHint");
    hint.hidden = false;
  }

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
    if (apiAvailable === false) {
      cachedEntries = readLocalEntries();
      paintHistory();
      showLocalStorageHint();
      return;
    }

    const response = await fetch(API.entries);
    if (response.status === 404) {
      apiAvailable = false;
      cachedEntries = readLocalEntries();
      paintHistory();
      showLocalStorageHint();
      return;
    }
    if (!response.ok) {
      throw new Error(await readError(response));
    }
    apiAvailable = true;
    cachedEntries = await response.json();
    paintHistory();
  }

  async function deleteEntry(id) {
    if (apiAvailable === false) {
      const entries = readLocalEntries().filter((entry) => entry.id !== id);
      localStorage.setItem(LOCAL_ENTRIES_KEY, JSON.stringify(entries));
      showToast("Entry deleted.");
      await loadHistory();
      return;
    }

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
      let payload;
      if (apiAvailable === false) {
        payload = saveLocalEntry(selectedMood, noteInput.value.trim());
      } else {
        const response = await fetch(API.log, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mood: selectedMood,
            note: noteInput.value.trim(),
          }),
        });

        if (response.status === 404) {
          apiAvailable = false;
          payload = saveLocalEntry(selectedMood, noteInput.value.trim());
          showLocalStorageHint();
        } else {
          if (!response.ok) {
            throw new Error(await readError(response));
          }
          apiAvailable = true;
          payload = await response.json();
        }
      }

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
