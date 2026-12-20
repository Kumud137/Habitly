// ===== 1. Dates =====

// Date return karta hai
// getDateString(0) = aaj, getDateString(1) = kal
function getDateString(daysAgo) {
  const date = new Date();

  date.setDate(date.getDate() - daysAgo);

  return date.toLocaleDateString("en-CA");
}

// Current date
function getToday() {
  return getDateString(0);
}

// Last 7 day dates , today starting
function getLastSevenDays() {
  const days = [];

  for (let i = 6; i >= 0; i--) {
    days.push(getDateString(i));
  }

  return days;
}

// Show date in the header
document.getElementById("currentDate").textContent =
  new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

// ===== 2. Habits data =====

let habits = [
  { id: 1, name: "Reading", emoji: "📚", completedDates: [] },
  { id: 2, name: "Exercise", emoji: "🏃", completedDates: [] },
  { id: 3, name: "Meditation", emoji: "🧘", completedDates: [] },
  { id: 4, name: "Coding", emoji: "💻", completedDates: [] },
  { id: 5, name: "Drink Water", emoji: "💧", completedDates: [] },
];

// Filter decide , pending , done , all
let currentFilter = "all";

// ===== 3. Save and load (localStorage) =====

function saveHabits() {
  try {
    localStorage.setItem("habitlyHabits", JSON.stringify(habits));
  } catch (error) {
    console.log("Could not save habits:", error);
  }
}

function loadHabits() {
  try {
    const savedData = localStorage.getItem("habitlyHabits");

    if (savedData !== null) {
      const savedHabits = JSON.parse(savedData);

      if (Array.isArray(savedHabits)) {
        habits = savedHabits;
      }
    }
  } catch (error) {
    console.log("Could not load habits:", error);
  }

  // CompletedDatelist is necessary for older data, so ensure it's an array
  habits.forEach(function (habit) {
    if (!Array.isArray(habit.completedDates)) {
      habit.completedDates = [];
    }
  });
}

// ===== 4. Streak =====

// continue streak calculate of how many days in a row the habit has been completed
// today done or not otherwise yesterday streak count
function calculateStreak(completedDates) {
  let streak = 0;

  let daysAgo = completedDates.includes(getToday()) ? 0 : 1;

  while (true) {
    const date = getDateString(daysAgo);

    if (completedDates.includes(date)) {
      streak++;
      daysAgo++;
    } else {
      break;
    }
  }

  return streak;
}

// ===== 5. Show habits on the page =====

// Escape HTML special characters to prevent XSS
function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// one habit card create
function createHabitCard(habit) {
  const isCompleted = habit.completedDates.includes(getToday());
  const streak = calculateStreak(habit.completedDates);

  let buttonText = "Complete";
  let buttonClass = "complete-btn";

  if (isCompleted) {
    buttonText = "✓ Completed";
    buttonClass = "complete-btn completed";
  }

  // Orange badge only when streak is greater than 0, otherwise gray badge
  let streakClass = "streak-count";
  let streakText = streak + " day streak";

  if (streak > 0) {
    streakClass = "streak-count active";
  }

  if (streak === 1) {
    streakText = "1 day streak";
  }

  return `
    <div class="habit-card">
      <p>${habit.emoji}</p>
      <h2>${escapeHtml(habit.name)}</h2>
      <span class="${streakClass}"><span class="flame">🔥</span> ${streakText}</span>
      <button class="${buttonClass}" onclick="completeHabit(${habit.id})">
        ${buttonText}
      </button>
      <button class="delete-btn" onclick="deleteHabit(${habit.id})">
        Delete
      </button>
    </div>
  `;
}

// Habits ko filter karke render karta hai
function renderHabits() {
  const container = document.getElementById("habitsContainer");

  const today = getToday();

  let filteredHabits = habits;

  if (currentFilter === "done") {
    filteredHabits = habits.filter(function (habit) {
      return habit.completedDates.includes(today);
    });
  } else if (currentFilter === "pending") {
    filteredHabits = habits.filter(function (habit) {
      return !habit.completedDates.includes(today);
    });
  }

  if (filteredHabits.length === 0) {
    container.innerHTML = `
      <p class="empty-state">
        No habits found! 🌱
      </p>
    `;
  } else {
    container.innerHTML = filteredHabits.map(createHabitCard).join("");
  }

  updateSummary();
  updateWeeklyChart();
  updateBestStreak();
  updateWeeklyPercentage();
  saveHabits();
}

// "Done today" update summary
function updateSummary() {
  const today = getToday();

  const doneHabits = habits.filter(function (habit) {
    return habit.completedDates.includes(today);
  });

  document.getElementById("doneToday").textContent =
    doneHabits.length + "/" + habits.length;
}

// ===== 6. Complete and delete =====

function completeHabit(id) {
  const habit = habits.find(function (item) {
    return item.id === id;
  });

  const today = getToday();

  if (habit.completedDates.includes(today)) {
    //today already completed, so unmark it
    habit.completedDates = habit.completedDates.filter(function (date) {
      return date !== today;
    });
  } else {
    habit.completedDates.push(today);
  }

  renderHabits();
}

function deleteHabit(id) {
  const sure = confirm("Are you sure you want to delete this habit?");

  if (sure) {
    habits = habits.filter(function (habit) {
      return habit.id !== id;
    });
    renderHabits();
  }
}

// ===== 7. Pick an emoji =====

let selectedEmoji = "📖";

const emojiButtons = document.querySelectorAll(".emoji-btn");

emojiButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    selectedEmoji = button.textContent;

    // remove all buttons highlight and highlight the selected one
    emojiButtons.forEach(function (btn) {
      btn.classList.remove("selected");
    });
    button.classList.add("selected");
  });
});

// ===== 8. Add a new habit =====

const habitInput = document.getElementById("habitInput");
const addHabitBtn = document.getElementById("addHabitBtn");
const message = document.getElementById("message");

function addHabit() {
  const habitName = habitInput.value.trim();

  // Check 1: name is empty
  if (habitName === "") {
    message.textContent = "Please enter a habit name!";
    return;
  }

  // Check 2: already same name exists (case insensitive)
  const alreadyExists = habits.some(function (habit) {
    return habit.name.toLowerCase() === habitName.toLowerCase();
  });

  if (alreadyExists) {
    message.textContent = "This habit already exists!";
    return;
  }

  // Add new habit to the list
  const newHabit = {
    id: Date.now(),
    name: habitName,
    emoji: selectedEmoji,
    completedDates: [],
  };

  habits.push(newHabit);

  habitInput.value = "";
  message.textContent = "";

  renderHabits();
}

// Add button click
addHabitBtn.addEventListener("click", addHabit);

// Enter key
habitInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    addHabit();
  }
});

// remove message when user starts typing again
habitInput.addEventListener("input", function () {
  message.textContent = "";
});

// ===== 9. Daily quote =====

// Internet or API fallback ke liye quotes ka array
const fallbackQuotes = [
  { quote: "Small steps every day lead to big results.", author: "Unknown" },
  { quote: "Success starts with self-discipline.", author: "Unknown" },
  { quote: "Make today count!", author: "Unknown" },
];

function showQuote(quote, author) {
  document.getElementById("quoteText").textContent = '"' + quote + '"';
  document.getElementById("quoteAuthor").textContent = "— " + author;
}

async function loadDailyQuote() {
  document.getElementById("quoteText").textContent = "Loading...";
  document.getElementById("quoteAuthor").textContent = "";

  try {
    const response = await fetch("https://dummyjson.com/quotes/random");

    if (!response.ok) {
      throw new Error("Quote request failed");
    }

    const data = await response.json();
    showQuote(data.quote, data.author);
  } catch (error) {
    const randomNumber = Math.floor(Math.random() * fallbackQuotes.length);
    const randomQuote = fallbackQuotes[randomNumber];
    showQuote(randomQuote.quote, randomQuote.author);
  }
}

// ===== 10. Weekly chart and stats =====

// How much percentage of habits completed on a given date
// when no habit exists, return 0% when all habits completed, return 100%
function getCompletionPercentage(dateString) {
  if (habits.length === 0) {
    return 0;
  }

  let completed = 0;

  habits.forEach(function (habit) {
    if (habit.completedDates.includes(dateString)) {
      completed++;
    }
  });

  return (completed / habits.length) * 100;
}

// Last 7 days chart update 
function updateWeeklyChart() {
  const chart = document.getElementById("weeklyChart");

  if (!chart) return;

  const today = getToday();
  let chartHTML = "";

  getLastSevenDays().forEach(function (dateString) {
    const percentage = Math.round(getCompletionPercentage(dateString));

    const dayName = new Date(dateString + "T00:00:00").toLocaleDateString(
      "en-US",
      { weekday: "short" }
    );

    let todayClass = "";

    if (dateString === today) {
      todayClass = "today";
    }

    chartHTML += `
      <div class="chart-day ${todayClass}">
        <div class="bar-area">
          <div class="bar" style="height: ${percentage}%"></div>
        </div>
        <strong>${percentage}%</strong>
        <span>${dayName}</span>
      </div>
    `;
  });

  chart.innerHTML = chartHTML;
}

// Best streak =  big streak among all habits
function updateBestStreak() {
  let bestStreak = 0;

  habits.forEach(function (habit) {
    const streak = calculateStreak(habit.completedDates);

    if (streak > bestStreak) {
      bestStreak = streak;
    }
  });

  document.getElementById("bestStreak").textContent = bestStreak + " Days 🔥";
}

// This week = last 7 days average completion
function updateWeeklyPercentage() {
  const days = getLastSevenDays();

  let total = 0;

  days.forEach(function (dateString) {
    total += getCompletionPercentage(dateString);
  });

  const weeklyPercentage = Math.round(total / days.length);

  document.getElementById("weeklyPercentage").textContent =
    weeklyPercentage + "%";
}

// ===== 11. Habit filters =====

const filterButtons = document.querySelectorAll(".filter-btn");

filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    currentFilter = button.dataset.filter;

    filterButtons.forEach(function (btn) {
      btn.classList.remove("active");
    });

    button.classList.add("active");

    renderHabits();
  });
});

// ===== 12. Start the app =====

loadHabits();
renderHabits();
loadDailyQuote();