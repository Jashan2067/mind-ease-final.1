// Open Tabs + Pause All Media
function openTab(tabName) {
  const tabs = document.getElementsByClassName("tabcontent");
  for (let tab of tabs) tab.style.display = "none";

  // Pause all audio/video and reset meditation timer
  pauseAllMedia();
  resetMeditationTimer();

  document.getElementById(tabName).style.display = "block";
}

// Default open + setup
document.addEventListener("DOMContentLoaded", () => {
  openTab("songs");
  setupMediaControls();
  setupChart();
  loadJournals();
});

// Pause all audio & video
function pauseAllMedia() {
  document.querySelectorAll("audio, video").forEach(media => media.pause());
}

// Ensure only one media plays at a time
function setupMediaControls() {
  const allMedia = document.querySelectorAll("audio, video");
  allMedia.forEach(media => {
    media.addEventListener("play", () => {
      allMedia.forEach(other => {
        if (other !== media) other.pause();
      });
    });
  });
}

// -------------------- MEDITATION TIMER --------------------
const startBtn = document.getElementById("startMeditation");
let interval;
let seconds = 300;

if (startBtn) {
  startBtn.addEventListener("click", () => {
    const display = document.getElementById("timerDisplay");
    clearInterval(interval);
    seconds = 300;
    display.textContent = formatTime(seconds);

    interval = setInterval(() => {
      seconds--;
      display.textContent = formatTime(seconds);
      if (seconds <= 0) {
        clearInterval(interval);
        display.textContent = "✅ Time's up! Great job staying mindful!";
      }
    }, 1000);
  });
}

function resetMeditationTimer() {
  clearInterval(interval);
  const display = document.getElementById("timerDisplay");
  if (display) {
    seconds = 300;
    display.textContent = "⏸️ Meditation stopped. Please start again.";
  }
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) resetMeditationTimer();
});

function formatTime(seconds) {
  const min = Math.floor(seconds / 60);
  const sec = seconds % 60;
  return `⏳ ${min}:${sec < 10 ? "0" : ""}${sec}`;
}

// -------------------- JOURNAL SYSTEM --------------------
const input = document.getElementById("journalInput");
const saveBtn = document.getElementById("saveJournal");
const clearBtn = document.getElementById("clearJournals");
const list = document.getElementById("journalList");

// Load saved journals when page loads
function loadJournals() {
  const journals = JSON.parse(localStorage.getItem("journals")) || [];
  list.innerHTML = "";
  journals.forEach((text, index) => addJournalToList(text, index));
}

// Save a new journal
if (saveBtn) {
  saveBtn.addEventListener("click", () => {
    const text = input.value.trim();
    if (text === "") return alert("Please write something first!");

    const journals = JSON.parse(localStorage.getItem("journals")) || [];
    journals.unshift(`${text} — ${new Date().toLocaleString()}`);
    localStorage.setItem("journals", JSON.stringify(journals));

    input.value = "";
    loadJournals();
  });
}

// Clear all journals
if (clearBtn) {
  clearBtn.addEventListener("click", () => {
    if (confirm("Are you sure you want to delete all your journal entries?")) {
      localStorage.removeItem("journals");
      list.innerHTML = "";
    }
  });
}

// Add a journal entry to the list
function addJournalToList(text, index) {
  const div = document.createElement("div");
  div.className = "journal-item";
  div.innerHTML = `
    <span>${text}</span>
    <button class="delete-btn">🗑️</button>
  `;
  div.querySelector(".delete-btn").addEventListener("click", () => deleteJournal(index));
  list.appendChild(div);
}

// Delete specific journal
function deleteJournal(index) {
  const journals = JSON.parse(localStorage.getItem("journals")) || [];
  journals.splice(index, 1);
  localStorage.setItem("journals", JSON.stringify(journals));
  loadJournals();
}

// -------------------- CHART + INSIGHTS --------------------
function setupChart() {
  const ctx = document.getElementById("moodChart");
  if (!ctx) return;

  new Chart(ctx, {
    type: "line",
    data: {
      labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      datasets: [
        {
          label: "Mood Level (1–10)",
          data: [6, 7, 8, 6, 9, 7, 8],
          borderColor: "#46211A",
          backgroundColor: "rgba(70, 33, 26, 0.2)",
          fill: true,
          tension: 0.3
        }
      ]
    },
    options: {
      scales: { y: { min: 0, max: 10 } }
    }
  });

  document.getElementById("insightBox").innerHTML =
    "💡 Average mood: <b>7.3/10</b><br>Keep your positivity going strong 🌻";
}
