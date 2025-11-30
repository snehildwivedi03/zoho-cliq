let timerInterval;
let timeLeft = 25 * 60;
let isRunning = false;
let extensionId = "YOUR_EXTENSION_ID_HERE";

const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");
const startBtn = document.getElementById("start-btn");
const stopBtn = document.getElementById("stop-btn");
const totalMinutesEl = document.getElementById("total-minutes");
const themeToggle = document.getElementById("theme-toggle");

themeToggle.addEventListener("change", () => {
  document.body.setAttribute(
    "data-theme",
    themeToggle.checked ? "dark" : "light"
  );
});

function updateDisplay() {
  const m = Math.floor(timeLeft / 60);
  const s = timeLeft % 60;
  minutesEl.textContent = m.toString().padStart(2, "0");
  secondsEl.textContent = s.toString().padStart(2, "0");
}

async function callDelugeFunction(fnName, data = {}) {
  try {
    const response = await window.ZOHO.cliq.executeFunction(
      extensionId,
      fnName,
      data
    );
    return response;
  } catch (e) {
    console.error("Error:", e);
  }
}

startBtn.addEventListener("click", async () => {
  if (isRunning) return;

  await callDelugeFunction("starttimer");

  isRunning = true;
  startBtn.disabled = true;
  stopBtn.disabled = false;

  timerInterval = setInterval(() => {
    if (timeLeft > 0) {
      timeLeft--;
      updateDisplay();
    } else {
      stopTimer();
    }
  }, 1000);
});

stopBtn.addEventListener("click", stopTimer);

async function stopTimer() {
  if (!isRunning) return;

  clearInterval(timerInterval);
  isRunning = false;
  startBtn.disabled = false;
  stopBtn.disabled = true;

  timeLeft = 25 * 60;
  updateDisplay();

  const result = await callDelugeFunction("stoptimer");
  if (result && result.totalMinutes) {
    totalMinutesEl.textContent = `${result.totalMinutes} min`;
  }
}

async function init() {
  updateDisplay();
  const result = await callDelugeFunction("fetchTodayTotal");
  if (result && result.totalMinutes) {
    totalMinutesEl.textContent = `${result.totalMinutes} min`;
  }
}

window.onload = function () {
  window.ZOHO.embeddedApp.init().then(() => {
    init();
  });
};
