const state = {
  user: null,
  activeTab: "javascript",
  timers: { javascript: 0, html: 0, css: 0, Mathematics: 0 },
  notes: { javascript: "", html: "", css: "", Mathematics: "" },
  timerInterval: null,
};

const contentData = {
  javascript: {
    title: "JavaScript Basics",
    text: "<p>JavaScript is a scripting language that enables you to create dynamically updating content, control multimedia, animate images, and pretty much everything else. It is the brain of the webpage.</p><br><ul><li><strong>Variables:</strong> let name = 'John';</li><li><strong>Functions:</strong> function doWork() { ... }</li></ul>",
  },
  html: {
    title: "HTML Fundamentals",
    text: "<p>HTML (HyperText Markup Language) is the code that is used to structure a web page and its content. It consists of a series of elements, which you use to enclose, or wrap, different parts of the content to make it appear a certain way.</p>",
  },
  css: {
    title: "CSS Styling",
    text: "<p>Cascading Style Sheets (CSS) is a stylesheet language used to describe the presentation of a document written in HTML. CSS describes how elements should be rendered on screen, on paper, in speech, or on other media.</p>",
  },
  Mathematics: {
    title: "Mathematics Overview",
    text: "<p>Mathematics is the study of numbers, shapes, and patterns. It is used in everything from building bridges to designing computer algorithms.</p>",
  },
};

// --- DOM Elements ---
const els = {
  welcomeScreen: document.getElementById("welcome-screen"),
  appContainer: document.getElementById("app-container"),
  loginForm: document.getElementById("login-form"),
  usernameInput: document.getElementById("username-input"),
  displayName: document.getElementById("display-name"),
  studyView: document.getElementById("study-view"),
  summaryView: document.getElementById("summary-view"),
  topicTitle: document.getElementById("topic-title"),
  topicContent: document.getElementById("topic-content"),
  notesArea: document.getElementById("notes-area"),
  timerText: document.getElementById("timer-text"),
  timerBadge: document.getElementById("timer-display"),
  navItems: document.querySelectorAll(".nav-item"),
  totalTimeDisplay: document.getElementById("total-time"),
  breakdownList: document.getElementById("breakdown-list"),
  logoutBtn: document.getElementById("logout-btn"),
};

// --- Functions ---

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s.toString().padStart(2, "0")}s`;
}

function startTimer() {
  if (state.timerInterval) clearInterval(state.timerInterval);

  state.timerInterval = setInterval(() => {
    if (state.activeTab !== "summary") {
      state.timers[state.activeTab]++;
      updateTimerDisplay();
    }
  }, 1000);
}

function updateTimerDisplay() {
  // Update the top badge
  const currentSeconds = state.timers[state.activeTab] || 0;
  els.timerText.textContent = formatTime(currentSeconds);
}

function renderContent() {
  if (state.activeTab === "summary") {
    els.studyView.classList.add("hidden");
    els.summaryView.classList.remove("hidden");
    els.timerBadge.style.opacity = "0.5"; // Dim timer in summary
    renderSummary();
  } else {
    els.studyView.classList.remove("hidden");
    els.summaryView.classList.add("hidden");
    els.timerBadge.style.opacity = "1";

    // Update text content
    const data = contentData[state.activeTab];
    els.topicTitle.textContent = data.title;
    els.topicContent.innerHTML = data.text;

    // Update notes content
    els.notesArea.value = state.notes[state.activeTab] || "";

    updateTimerDisplay();
  }

  // Update Nav Classes
  els.navItems.forEach((item) => {
    const tabName = item.getAttribute("onclick").match(/'([^']+)'/)[1];
    if (tabName === state.activeTab) item.classList.add("active");
    else item.classList.remove("active");
  });
}

function renderSummary() {
  const total = Object.values(state.timers).reduce((a, b) => a + b, 0);
  els.totalTimeDisplay.textContent = formatTime(total);

  // Generate breakdown bars
  els.breakdownList.innerHTML = Object.entries(state.timers)
    .map(([subject, time]) => {
      const pct = total > 0 ? (time / total) * 100 : 0;
      return `
                    <div>
                        <div class="flex justify-between" style="font-size: 0.875rem; margin-bottom: 0.25rem;">
                            <span style="text-transform: capitalize; font-weight: 500;">${subject}</span>
                            <span style="color: var(--text-gray);">${formatTime(
                              time
                            )}</span>
                        </div>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${pct}%"></div>
                        </div>
                    </div>
                `;
    })
    .join("");
}

// --- Event Handlers ---

// 1. Login
els.loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = els.usernameInput.value.trim();
  if (name) {
    state.user = name;
    els.displayName.textContent = name;
    els.welcomeScreen.classList.add("hidden");
    els.appContainer.classList.remove("hidden");
    renderContent(); // Initial render
    startTimer();
  }
});

// 2. Navigation (Exposed globally for onclick in HTML)
window.switchTab = (tabName) => {
  state.activeTab = tabName;
  renderContent();
};

// 3. Notes Autosave
els.notesArea.addEventListener("input", (e) => {
  if (state.activeTab !== "summary") {
    state.notes[state.activeTab] = e.target.value;
  }
});

// 4. Logout
els.logoutBtn.addEventListener("click", () => {
  clearInterval(state.timerInterval);
  state.user = null;
  els.appContainer.classList.add("hidden");
  els.welcomeScreen.classList.remove("hidden");
  els.usernameInput.value = "";
  // Optional: Reset state? Keeping it allows "resume" feeling if they log back in
});
