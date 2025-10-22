(function initDashboard() {
  document.addEventListener("DOMContentLoaded", () => {
    // Elements
    const quoteEl = document.getElementById("quote");
    const selectedDateEl = document.getElementById("selectedDate");
    const calendarEl = document.getElementById("calendar");
    const taskListEl = document.getElementById("taskList");
    const taskNameInput = document.getElementById("taskName");
    const taskPrioritySelect = document.getElementById("taskPriority");
    const taskTimeInput = document.getElementById("taskTime");
    const addTaskBtn = document.getElementById("addTask");
    const prevMonthBtn = document.getElementById("prevMonth");
    const nextMonthBtn = document.getElementById("nextMonth");
    const logoutBtn = document.getElementById("logoutBtn");

    // Helpers
    const safeParse = (key, fallback) => {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch {
        return fallback;
      }
    };
    const USERS_KEY = "users";
    const CURRENT_KEY = "currentUser";

    // Auth
    const currentUser = localStorage.getItem(CURRENT_KEY);
    if (!currentUser) {
      alert("No user logged in!");
      window.location.href = "index.html";
      return;
    }

    const users = safeParse(USERS_KEY, {});
    if (!users[currentUser]) users[currentUser] = { password: "", tasks: {} };
    let tasksData = users[currentUser].tasks || {};

    // Quotes
    const quotes = [
      "Stay focused and never give up!",
      "Small steps every day lead to big results.",
      "Your task today is your success tomorrow.",
      "Plan your work and work your plan.",
      "Every completed task is a step forward!"
    ];
    quoteEl.textContent = quotes[Math.floor(Math.random() * quotes.length)];

    // Calendar
    let viewYear, viewMonth;
    const today = new Date();
    viewYear = today.getFullYear();
    viewMonth = today.getMonth();
    let selectedDate = today.toISOString().split("T")[0];
    selectedDateEl.textContent = selectedDate;

    function generateCalendar(year, month) {
      calendarEl.innerHTML = "";

      const firstDay = new Date(year, month, 1).getDay();
      const daysInMonth = new Date(year, month + 1, 0).getDate();

      const header = document.createElement("div");
      header.className = "cal-header";
      header.textContent = new Date(year, month, 1).toLocaleString(undefined, {
        month: "long",
        year: "numeric",
      });
      header.style.gridColumn = "span 7";
      calendarEl.appendChild(header);

      const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      weekdays.forEach((d) => {
        const w = document.createElement("div");
        w.className = "weekday";
        w.textContent = d;
        calendarEl.appendChild(w);
      });

      for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement("div");
        empty.className = "day empty";
        calendarEl.appendChild(empty);
      }

      for (let day = 1; day <= daysInMonth; day++) {
        const dayDiv = document.createElement("div");
        dayDiv.className = "day";
        dayDiv.textContent = String(day);

        const monthStr = String(month + 1).padStart(2, "0");
        const dayStr = String(day).padStart(2, "0");
        const dateStr = ${year}-${monthStr}-${dayStr};
        dayDiv.dataset.date = dateStr;

        if (dateStr === selectedDate) dayDiv.classList.add("selected");

        if (tasksData[dateStr] && tasksData[dateStr].length > 0) {
          const dot = document.createElement("span");
          dot.className = "dot";
          dayDiv.appendChild(dot);
        }

        dayDiv.addEventListener("click", () => {
          document.querySelectorAll(".day").forEach((d) => d.classList.remove("selected"));
          dayDiv.classList.add("selected");
          selectedDate = dateStr;
          selectedDateEl.textContent = selectedDate;
          renderTasks();
        });

        calendarEl.appendChild(dayDiv);
      }
    }

    prevMonthBtn.addEventListener("click", () => {
      viewMonth--;
      if (viewMonth < 0) {
        viewMonth = 11;
        viewYear--;
      }
      generateCalendar(viewYear, viewMonth);
    });

    nextMonthBtn.addEventListener("click", () => {
      viewMonth++;
      if (viewMonth > 11) {
        viewMonth = 0;
        viewYear++;
      }
      generateCalendar(viewYear, viewMonth);
    });

    // Tasks
    function renderTasks() {
      taskListEl.innerHTML = "";
      const tasks = tasksData[selectedDate] || [];

      tasks.forEach((task, index) => {
        const li = document.createElement("li");
        li.className = task${task.completed ? " completed" : ""};
        li.innerHTML = `
          <div class="task-left">
            <span class="task-name">${task.taskName}</span>
            <span class="badge ${task.priority.toLowerCase()}">${task.priority}</span>
            ${task.deadline ? <span class="time">| ${task.deadline}</span> : ""}
          </div>
          <div class="task-actions">
            <button class="complete">${task.completed ? "Undo" : "Done"}</button>
            <button class="delete">✖</button>
          </div>
        `;

        li.querySelector(".complete").addEventListener("click", () => {
          task.completed = !task.completed;
          saveTasks();
          renderTasks();
          generateCalendar(viewYear, viewMonth);
        });

        li.querySelector(".delete").addEventListener("click", () => {
          tasks.splice(index, 1);
          if (tasks.length === 0) delete tasksData[selectedDate];
          saveTasks();
          renderTasks();
          generateCalendar(viewYear, viewMonth);
        });

        taskListEl.appendChild(li);
      });
    }

    function saveTasks() {
      users[currentUser].tasks = tasksData;
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }

    addTaskBtn.addEventListener("click", () => {
      const taskName = taskNameInput.value.trim();
      const priority = taskPrioritySelect.value;
      const deadline = taskTimeInput.value;

      if (!taskName) return alert("Enter a task name.");

      if (!tasksData[selectedDate]) tasksData[selectedDate] = [];
      tasksData[selectedDate].push({ taskName, priority, deadline, completed: false });
      saveTasks();
      renderTasks();
      generateCalendar(viewYear, viewMonth);

      taskNameInput.value = "";
      taskTimeInput.value = "";
    });

    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem(CURRENT_KEY);
      window.location.href = "index.html";
    });

    // Initial render
    generateCalendar(viewYear, viewMonth);
    renderTasks();
  });
})();