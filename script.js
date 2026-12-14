// ===== 1. Today's date =====

// Returns today's date like "2026-12-14" (local time)
function getToday() {
  return new Date().toLocaleDateString("en-CA");
}

// Show the date in the header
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

  // Make sure every habit has a completedDates list
  habits.forEach(function (habit) {
    if (!Array.isArray(habit.completedDates)) {
      habit.completedDates = [];
    }
  });
}

// ===== 4. Show habits on the page =====

// Makes the HTML for one habit card
function createHabitCard(habit) {
  const isCompleted = habit.completedDates.includes(getToday());

  let buttonText = "Complete";
  let buttonClass = "complete-btn";

  if (isCompleted) {
    buttonText = "✓ Completed";
    buttonClass = "complete-btn completed";
  }

  return `
    <div class="habit-card">
      <p>${habit.emoji}</p>
      <h2>${habit.name}</h2>
      <button class="${buttonClass}" onclick="completeHabit(${habit.id})">
        ${buttonText}
      </button>
      <button class="delete-btn" onclick="deleteHabit(${habit.id})">
        Delete
      </button>
    </div>
  `;
}

// Draws all the cards (call this every time habits change)
function renderHabits() {
  const container = document.getElementById("habitsContainer");

  if (habits.length === 0) {
    container.innerHTML = `
      <p class="empty-state">
        No habits yet. Add your first habit to get started! 🌱
      </p>
    `;
  } else {
    container.innerHTML = habits.map(createHabitCard).join("");
  }

  updateSummary();
  saveHabits();
}

// Updates the "Done Today" number
function updateSummary() {
  const today = getToday();

  const doneHabits = habits.filter(function (habit) {
    return habit.completedDates.includes(today);
  });

  document.getElementById("doneToday").textContent =
    doneHabits.length + "/" + habits.length;
}

// ===== 5. Complete and delete =====

function completeHabit(id) {
  const habit = habits.find(function (item) {
    return item.id === id;
  });

  const today = getToday();

  if (habit.completedDates.includes(today)) {
    // Already done today, so undo it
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

// ===== 6. Pick an emoji =====

let selectedEmoji = "📖";

const emojiButtons = document.querySelectorAll(".emoji-btn");

emojiButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    selectedEmoji = button.textContent;

    // Remove the highlight from all buttons, then add it to the clicked one
    emojiButtons.forEach(function (btn) {
      btn.classList.remove("selected");
    });
    button.classList.add("selected");
  });
});

// ===== 7. Add a new habit =====

const habitInput = document.getElementById("habitInput");
const addHabitBtn = document.getElementById("addHabitBtn");
const message = document.getElementById("message");

function addHabit() {
  const habitName = habitInput.value.trim();

  // Check 1: empty name
  if (habitName === "") {
    message.textContent = "Please enter a habit name!";
    return;
  }

  // Check 2: same name already exists
  const alreadyExists = habits.some(function (habit) {
    return habit.name.toLowerCase() === habitName.toLowerCase();
  });

  if (alreadyExists) {
    message.textContent = "This habit already exists!";
    return;
  }

  // Add the new habit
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

// Hide the message when the user starts typing again
habitInput.addEventListener("input", function () {
  message.textContent = "";
});

// ===== 8. Daily quote =====

// Used when the internet or the API does not work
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

// ===== 9. Start the app =====

loadHabits();
renderHabits();
loadDailyQuote();