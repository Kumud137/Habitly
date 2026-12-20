# 🌱 Habitly

A clean, responsive habit tracker that helps users build better daily habits, track their streaks and see their progress over time.

Created as part of the **CodGen Frontend Development Internship**.

🔗 **Live Demo:** https://kumud137.github.io/Habitly/

---

## 📖 About the Project

Habitly is a simple habit tracker web application where users can add their daily habits, complete them every day and stay motivated.

It gives real insights about your habits: a streak for every habit, a weekly progress chart, live summary stats and filters to focus on what is left for today.

## ✨ Features

### Habits (Week 1 & 2)

- Add new habits with custom names.
- Choose emojis for different habits.
- Complete and undo daily habits.
- Delete habits with confirmation.
- Prevent empty and duplicate habit entries.
- Dynamically render habit cards using JavaScript.
- Save habits and completion dates using Local Storage.
- Display an empty state when no habits are available.
- Fetch daily motivational quotes using an API, with fallback quotes when the API is unavailable.
- Responsive layout for different screen sizes.

### Streaks & Insights (Week 3)

- **Streak counter:** every card shows how many days in a row the habit was completed. A missed day resets it to 0. If today is not done yet, the count starts from yesterday, so the streak does not drop to 0 every morning.
- **Weekly progress chart:** a bar chart of the last 7 days, built with plain HTML and CSS (no chart libraries). Each bar shows the percentage of habits completed that day, is labelled (Mon, Tue...) and today is highlighted.
- **Live summary stats:**
  - **Done Today:** habits completed today out of all habits.
  - **Best Streak:** the highest current streak across all habits.
  - **This Week:** the average completion rate over the last 7 days.
- **Filters:** All, Done Today and Pending, with a clear active state. The selected filter stays applied after adding, completing or deleting a habit.
- **Edge cases handled:** with no habits, the chart and stats show 0 and nothing breaks (no division by zero).

## 🧠 How the Streak Works

The streak is calculated by one pure function, `calculateStreak(completedDates)`, which takes the list of completed dates of a habit and returns a number.

1. Start from today, or from yesterday if today is not done yet.
2. Keep going back one day at a time while that date is in `completedDates`.
3. Count the days until a date is missing.

Dates are stored as `YYYY-MM-DD` strings, created by the helper `getDateString(daysAgo)`.

## 🛠️ Built With

- **HTML5** – Structure and semantic elements.
- **CSS3** – Styling, Flexbox, Grid, CSS variables and responsive design.
- **JavaScript** – DOM manipulation, event handling, date arithmetic and array methods (`filter`, `map`, `forEach`, `includes`, `some`).
- **Local Storage** – Save habits and progress.
- **DummyJSON API** – Fetch random motivational quotes.
- **GitHub Pages** – Deployment and hosting.

## 🎨 Design Guide

| Item | Value |
|---|---|
| Navy | `#0B1F3A` |
| Teal | `#14B8A6` |
| Background | `#F8FAFC` |
| Streak badge | Amber when active, grey at 0 |
| Cards | White with soft shadows |
| Font | Inter |

## 📁 Project Structure

```text
Habitly/
├── index.html
├── style.css
├── script.js
├── logo.png
└── README.md
```

## 🚀 Run Locally

1. Clone the repository:

```bash
git clone https://github.com/Kumud137/Habitly.git
```

2. Open the project folder:

```bash
cd Habitly
```

3. Open `index.html` in your browser.

No additional installation is required.

## 🧪 Testing Streaks

To test the streak quickly, open the browser console and run:

```js
habits[0].completedDates = [getDateString(1), getDateString(2), getDateString(3)];
renderHabits();
```

The first habit should show a 3 day streak (today is still pending), and Best Streak should show 3.

## 👩‍💻 Author

**Kumudani Boharpi**

- GitHub: https://github.com/Kumud137
- LinkedIn: https://www.linkedin.com/in/kumud-boharpi9a6051379/

## 🙏 Acknowledgements

Developed as part of the **CodGen Frontend Development Internship**.