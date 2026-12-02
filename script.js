// ===================================
// TASKFLOW - TASK MANAGEMENT APP
// ===================================

// Get HTML Elements
const taskInput = document.getElementById("taskInput");
const categoryInput = document.getElementById("category");
const priorityInput = document.getElementById("priority");
const dueDateInput = document.getElementById("dueDate");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");

const totalTasks = document.getElementById("totalTasks");
const activeTasks = document.getElementById("activeTasks");
const completedTasks = document.getElementById("completedTasks");

// Task Storage
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "All";
let searchText = "";
let editTaskId = null;

// ===================================
// SAVE TASKS
// ===================================

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// ===================================
// ADD / UPDATE TASK
// ===================================

const taskForm = document.querySelector(".task-form");

taskForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const title = taskInput.value.trim();

    if (title === "") {
        alert("Please enter a task!");
        return;
    }

    if (editTaskId !== null) {
        const task = tasks.find(task => task.id === editTaskId);

        task.title = title;
        task.category = categoryInput.value;
        task.priority = priorityInput.value;
        task.dueDate = dueDateInput.value;

        editTaskId = null;
        addTaskBtn.textContent = "+ Add Task";
    } else {
        const newTask = {
            id: Date.now(),
            title: title,
            category: categoryInput.value,
            priority: priorityInput.value,
            dueDate: dueDateInput.value,
            completed: false
        };

        tasks.push(newTask);
    }

    saveTasks();
    taskForm.reset();
    renderTasks();
});

// ===================================
// DISPLAY TASKS
// ===================================

function renderTasks() {
    taskList.innerHTML = "";

    const categoryFilter = document.getElementById("categoryFilter");

const selectedCategory = categoryFilter
    ? categoryFilter.value
    : "All";

let filteredTasks = tasks.filter(task => {

    const matchesFilter =
        currentFilter === "All" ||
        (currentFilter === "Active" && !task.completed) ||
        (currentFilter === "Completed" && task.completed);

    const matchesSearch =
        task.title.toLowerCase().includes(searchText.toLowerCase());

    const matchesCategory =
        selectedCategory === "All" ||
        task.category === selectedCategory;

    return matchesFilter && matchesSearch && matchesCategory;
});

    if (filteredTasks.length === 0) {
        taskList.innerHTML = `
            <p class="empty-message">No tasks found. Add a new task!</p>
        `;
    }

    filteredTasks.forEach(task => {
        const taskCard = document.createElement("div");

        taskCard.className = "task-item";

        taskCard.innerHTML = `
            <div class="task-details">
                <h3 class="${task.completed ? "completed-task" : ""}">
                    ${escapeHTML(task.title)}
                </h3>

                <div class="task-meta">
                    <span>${escapeHTML(task.category || "Personal")}</span>
                    <span class="priority ${task.priority.toLowerCase()}">
                        ${escapeHTML(task.priority || "Medium")}
                    </span>
                    <span>${task.dueDate || "No due date"}</span>
                </div>
            </div>

            <div class="task-actions">
                <button class="complete-btn" data-action="complete" data-id="${task.id}">
                    ${task.completed ? "Undo" : "Complete"}
                </button>

                <button class="edit-btn" data-action="edit" data-id="${task.id}">
                    Edit
                </button>

                <button class="delete-btn" data-action="delete" data-id="${task.id}">
                    Delete
                </button>
            </div>
        `;

        taskList.appendChild(taskCard);
    });

    updateDashboard();
}

// Basic HTML escaping for task titles
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// ===================================
// COMPLETE / EDIT / DELETE TASK
// ===================================

taskList.addEventListener("click", function (event) {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = Number(button.dataset.id);
    const action = button.dataset.action;

    const task = tasks.find(task => task.id === id);

    if (!task) return;

    if (action === "complete") {
        task.completed = !task.completed;
    }

    if (action === "delete") {
        if (confirm("Are you sure you want to delete this task?")) {
            tasks = tasks.filter(task => task.id !== id);
        }
    }

    if (action === "edit") {
        taskInput.value = task.title;
        categoryInput.value = task.category || "Personal";
        priorityInput.value = task.priority || "Medium";
        dueDateInput.value = task.dueDate || "";

        editTaskId = id;
        addTaskBtn.textContent = "Update Task";

        taskInput.focus();
        return;
    }

    saveTasks();
    renderTasks();
});

// ===================================
// FILTER TASKS
// ===================================

document.querySelectorAll("[data-filter]").forEach(button => {
    button.addEventListener("click", function () {
        currentFilter = this.dataset.filter;

        document.querySelectorAll("[data-filter]").forEach(btn => {
            btn.classList.remove("active");
        });

        this.classList.add("active");

        renderTasks();
    });
});

// ===================================
// SEARCH TASKS
// ===================================

const searchInput = document.getElementById("searchInput");

if (searchInput) {
    searchInput.addEventListener("input", function () {
        searchText = this.value;
        renderTasks();
    });
}
// CATEGORY FILTER EVENT

const categoryFilterElement = document.getElementById("categoryFilter");

if (categoryFilterElement) {
    categoryFilterElement.addEventListener("change", function () {
        renderTasks();
    });
}

// ===================================
// DASHBOARD COUNTS
// ===================================

function updateDashboard() {
    const completed = tasks.filter(task => task.completed).length;
    const active = tasks.length - completed;

    totalTasks.textContent = tasks.length;
    activeTasks.textContent = active;
    completedTasks.textContent = completed;
}

// ===================================
// LIGHT / DARK THEME
// ===================================

const themeToggle = document.getElementById("themeToggle");

if (themeToggle) {
    const savedTheme = localStorage.getItem("taskflowTheme") || "light";

    document.documentElement.setAttribute("data-theme", savedTheme);

    function updateThemeButton() {
        const currentTheme =
            document.documentElement.getAttribute("data-theme");

        themeToggle.textContent =
            currentTheme === "dark" ? "☀ Light Mode" : "🌙 Dark Mode";
    }

    updateThemeButton();

    themeToggle.addEventListener("click", function () {
        const currentTheme =
            document.documentElement.getAttribute("data-theme");

        const newTheme =
            currentTheme === "light" ? "dark" : "light";

        document.documentElement.setAttribute("data-theme", newTheme);

        localStorage.setItem("taskflowTheme", newTheme);

        updateThemeButton();
    });
}

// ===================================
// INITIAL LOAD
// ===================================

renderTasks();
// =====================================
// TASKFLOW - POMODORO FOCUS TIMER
// =====================================

const timerDisplay = document.getElementById("timerDisplay");
const timerStatus = document.getElementById("timerStatus");

const startTimer = document.getElementById("startTimer");
const pauseTimer = document.getElementById("pauseTimer");
const resetTimer = document.getElementById("resetTimer");

const timerModes = document.querySelectorAll(".timer-mode");

let timerDuration = 25 * 60;
let timeLeft = timerDuration;
let timerInterval = null;
let isRunning = false;


// DISPLAY TIMER

function updateTimerDisplay() {

    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    timerDisplay.textContent =
        String(minutes).padStart(2, "0") +
        ":" +
        String(seconds).padStart(2, "0");
}


// START TIMER

startTimer.addEventListener("click", function () {

    if (isRunning) return;

    isRunning = true;

    timerStatus.textContent = "Focus session in progress...";

    timerInterval = setInterval(function () {

        if (timeLeft > 0) {

            timeLeft--;
            updateTimerDisplay();

        } else {

            clearInterval(timerInterval);

            timerInterval = null;
            isRunning = false;

            timerStatus.textContent = "Session completed! Great job! 🎉";

            alert("Congratulations! Your session is completed!");

        }

    }, 1000);

});


// PAUSE TIMER

pauseTimer.addEventListener("click", function () {

    clearInterval(timerInterval);

    timerInterval = null;
    isRunning = false;

    timerStatus.textContent = "Timer paused.";

});


// RESET TIMER

resetTimer.addEventListener("click", function () {

    clearInterval(timerInterval);

    timerInterval = null;
    isRunning = false;

    timeLeft = timerDuration;

    updateTimerDisplay();

    timerStatus.textContent = "Timer reset. Ready to focus?";

});


// TIMER MODES

timerModes.forEach(function (button) {

    button.addEventListener("click", function () {

        clearInterval(timerInterval);

        timerInterval = null;
        isRunning = false;

        const selectedTime = Number(this.dataset.time);

        timerDuration = selectedTime * 60;
        timeLeft = timerDuration;

        timerModes.forEach(function (mode) {
            mode.classList.remove("active");
        });

        this.classList.add("active");

        updateTimerDisplay();

        timerStatus.textContent = "Ready for your session?";

    });

});


// INITIAL DISPLAY

updateTimerDisplay();
// =====================================
// TASKFLOW - MY NOTES FEATURE
// =====================================

// GET HTML ELEMENTS

const noteTitle = document.getElementById("noteTitle");
const noteContent = document.getElementById("noteContent");
const saveNoteBtn = document.getElementById("saveNoteBtn");
const notesList = document.getElementById("notesList");

// LOAD NOTES FROM LOCAL STORAGE

let notes = JSON.parse(localStorage.getItem("taskflowNotes")) || [];

let editingNoteId = null;


// SAVE NOTES

function saveNotesToStorage() {
    localStorage.setItem("taskflowNotes", JSON.stringify(notes));
}


// DISPLAY NOTES

function displayNotes() {

    notesList.innerHTML = "";

    if (notes.length === 0) {
        notesList.innerHTML = `
            <p class="empty-message">
                No notes yet. Create your first note!
            </p>
        `;
        return;
    }

    notes.forEach(function(note) {

        const noteCard = document.createElement("div");

        noteCard.className = "note-card";

        noteCard.innerHTML = `
            <h3>${escapeHTML(note.title)}</h3>

            <p>${escapeHTML(note.content)}</p>

            <div class="note-actions">

                <button
                    class="note-edit"
                    data-action="edit"
                    data-id="${note.id}">
                    Edit
                </button>

                <button
                    class="note-delete"
                    data-action="delete"
                    data-id="${note.id}">
                    Delete
                </button>

            </div>
        `;

        notesList.appendChild(noteCard);

    });

}


// ADD OR UPDATE NOTE

saveNoteBtn.addEventListener("click", function() {

    const title = noteTitle.value.trim();
    const content = noteContent.value.trim();

    if (title === "" || content === "") {
        alert("Please enter both title and note content!");
        return;
    }

    if (editingNoteId !== null) {

        const note = notes.find(
            note => note.id === editingNoteId
        );

        if (note) {
            note.title = title;
            note.content = content;
        }

        editingNoteId = null;
        saveNoteBtn.textContent = "+ Save Note";

    } else {

        const newNote = {
            id: Date.now(),
            title: title,
            content: content
        };

        notes.push(newNote);

    }

    saveNotesToStorage();

    noteTitle.value = "";
    noteContent.value = "";

    displayNotes();

});


// EDIT AND DELETE NOTES

notesList.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = Number(button.dataset.id);

    const action = button.dataset.action;

    const note = notes.find(note => note.id === id);

    if (!note) return;

    if (action === "edit") {

        noteTitle.value = note.title;
        noteContent.value = note.content;

        editingNoteId = id;

        saveNoteBtn.textContent = "Update Note";

        noteTitle.focus();

    }

    if (action === "delete") {

        if (confirm("Are you sure you want to delete this note?")) {

            notes = notes.filter(note => note.id !== id);

            saveNotesToStorage();

            displayNotes();

        }

    }

});


// INITIAL DISPLAY

displayNotes();
// =====================================
// TASKFLOW - CALENDAR FUNCTIONALITY
// =====================================

const calendarMonth = document.getElementById("calendarMonth");
const calendarDays = document.getElementById("calendarDays");
const prevMonthBtn = document.getElementById("prevMonth");
const nextMonthBtn = document.getElementById("nextMonth");

let calendarDate = new Date();

function renderCalendar() {

    if (!calendarMonth || !calendarDays) return;

    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    // Display month and year

    calendarMonth.textContent = calendarDate.toLocaleDateString(
        "en-US",
        {
            month: "long",
            year: "numeric"
        }
    );

    calendarDays.innerHTML = "";

    const firstDay = new Date(year, month, 1).getDay();

    const totalDays = new Date(year, month + 1, 0).getDate();

    const today = new Date();

    // Empty spaces before first date

    for (let i = 0; i < firstDay; i++) {

        const emptyDay = document.createElement("div");

        emptyDay.className = "calendar-day empty";

        calendarDays.appendChild(emptyDay);

    }

    // Create calendar dates

    for (let day = 1; day <= totalDays; day++) {

        const dayBox = document.createElement("div");

        dayBox.className = "calendar-day";

        // Highlight today's date

        if (
            day === today.getDate() &&
            month === today.getMonth() &&
            year === today.getFullYear()
        ) {
            dayBox.classList.add("today");
        }

        const dateNumber = document.createElement("strong");

        dateNumber.textContent = day;

        dayBox.appendChild(dateNumber);

        // Format date as YYYY-MM-DD

        const formattedDate =
            `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

        // Find tasks with matching due date

        const matchingTasks = tasks.filter(function(task) {
            return task.dueDate === formattedDate;
        });

        matchingTasks.forEach(function(task) {

            const taskLabel = document.createElement("span");

            taskLabel.className = "calendar-task";

            taskLabel.textContent = task.title;

            dayBox.appendChild(taskLabel);

        });

        calendarDays.appendChild(dayBox);

    }

}


// Previous month

prevMonthBtn.addEventListener("click", function() {

    calendarDate.setMonth(calendarDate.getMonth() - 1);

    renderCalendar();

});


// Next month

nextMonthBtn.addEventListener("click", function() {

    calendarDate.setMonth(calendarDate.getMonth() + 1);

    renderCalendar();

});


// Refresh calendar when task list changes

const calendarTaskList = document.getElementById("taskList");

if (calendarTaskList) {

    const calendarObserver = new MutationObserver(function() {
        renderCalendar();
    });

    calendarObserver.observe(calendarTaskList, {
        childList: true,
        subtree: true
    });

}


// Initial calendar display

renderCalendar();
// =====================================
// TASKFLOW - MY DAY FUNCTIONALITY
// =====================================

const todayTaskList = document.getElementById("todayTaskList");
const todayTotal = document.getElementById("todayTotal");
const todayPending = document.getElementById("todayPending");
const todayCompleted = document.getElementById("todayCompleted");

const dailyProgressText = document.getElementById("dailyProgressText");
const dailyProgressFill = document.getElementById("dailyProgressFill");


// GET TODAY'S DATE

function getTodayDate() {

    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

}


// DISPLAY TODAY'S TASKS

function renderMyDay() {

    if (!todayTaskList) return;

    const today = getTodayDate();

    const todaysTasks = tasks.filter(function(task) {
        return task.dueDate === today;
    });

    const completedCount = todaysTasks.filter(
        task => task.completed
    ).length;

    const pendingCount = todaysTasks.length - completedCount;

    // Update statistics

    todayTotal.textContent = todaysTasks.length;
    todayPending.textContent = pendingCount;
    todayCompleted.textContent = completedCount;

    // Calculate progress

    const progress = todaysTasks.length === 0
        ? 0
        : Math.round((completedCount / todaysTasks.length) * 100);

    dailyProgressText.textContent = progress + "%";
    dailyProgressFill.style.width = progress + "%";

    // Clear old tasks

    todayTaskList.innerHTML = "";

    if (todaysTasks.length === 0) {

        const message = document.createElement("p");

        message.className = "empty-message";
        message.textContent = "No tasks scheduled for today.";

        todayTaskList.appendChild(message);

        return;
    }

    // Display task cards

    todaysTasks.forEach(function(task) {

        const card = document.createElement("div");
        card.className = "today-task-item";

        const details = document.createElement("div");

        const title = document.createElement("h4");
        title.textContent = task.title;

        const category = document.createElement("p");
        category.textContent =
            `${task.category || "Personal"} | ${task.priority || "Medium"} Priority`;

        if (task.completed) {
            title.classList.add("completed-task");
        }

        details.appendChild(title);
        details.appendChild(category);

        const button = document.createElement("button");

        button.type = "button";
        button.dataset.id = String(task.id);
        button.dataset.action = "toggle";

        button.textContent = task.completed ? "Undo" : "Complete";

        if (task.completed) {
            button.classList.add("today-completed");
        }

        card.appendChild(details);
        card.appendChild(button);

        todayTaskList.appendChild(card);

    });

}


// COMPLETE / UNDO TODAY'S TASK

todayTaskList.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action='toggle']");

    if (!button) return;

    const id = Number(button.dataset.id);

    const task = tasks.find(task => task.id === id);

    if (!task) return;

    task.completed = !task.completed;

    saveTasks();

    renderTasks();

    renderMyDay();

});


// UPDATE MY DAY WHEN TASKS CHANGE

const myDayTaskList = document.getElementById("taskList");

if (myDayTaskList) {

    const myDayObserver = new MutationObserver(function() {
        renderMyDay();
    });

    myDayObserver.observe(myDayTaskList, {
        childList: true,
        subtree: true
    });

}


// INITIAL DISPLAY

renderMyDay();
// =====================================
// TASKFLOW - UPCOMING TASKS FUNCTIONALITY
// =====================================

const upcomingTaskList = document.getElementById("upcomingTaskList");
const upcomingTotal = document.getElementById("upcomingTotal");
const upcomingHigh = document.getElementById("upcomingHigh");


// DISPLAY UPCOMING TASKS

function renderUpcomingTasks() {

    if (!upcomingTaskList) return;

    const today = getTodayDate();

    // Get future tasks only

    const futureTasks = tasks
        .filter(function(task) {
            return task.dueDate && task.dueDate > today;
        })
        .sort(function(a, b) {
            return a.dueDate.localeCompare(b.dueDate);
        });

    // Count high-priority upcoming tasks

    const highPriorityCount = futureTasks.filter(function(task) {
        return task.priority === "High" && !task.completed;
    }).length;

    // Update summary

    upcomingTotal.textContent = futureTasks.length;
    upcomingHigh.textContent = highPriorityCount;

    // Clear old content

    upcomingTaskList.innerHTML = "";

    if (futureTasks.length === 0) {

        const message = document.createElement("p");

        message.className = "empty-message";
        message.textContent = "No upcoming tasks available.";

        upcomingTaskList.appendChild(message);

        return;
    }

    // Display upcoming task cards

    futureTasks.forEach(function(task) {

        const card = document.createElement("div");
        card.className = "upcoming-task-item";

        const details = document.createElement("div");
        details.className = "upcoming-task-details";

        const title = document.createElement("h3");
        title.textContent = task.title;

        if (task.completed) {
            title.classList.add("completed-task");
        }

        const dueDate = document.createElement("p");
        dueDate.textContent = "📅 Due: " + task.dueDate;

        const category = document.createElement("p");
        category.textContent = "Category: " + (task.category || "Personal");

        const status = document.createElement("p");
        status.textContent = task.completed ? "Status: Completed" : "Status: Pending";

        details.appendChild(title);
        details.appendChild(dueDate);
        details.appendChild(category);
        details.appendChild(status);

        const priority = document.createElement("span");

        priority.className = "upcoming-task-badge " +
            (task.priority || "Medium").toLowerCase();

        priority.textContent = (task.priority || "Medium") + " Priority";

        card.appendChild(details);
        card.appendChild(priority);

        upcomingTaskList.appendChild(card);

    });

}


// AUTOMATICALLY REFRESH WHEN TASKS CHANGE

const upcomingTaskObserver = new MutationObserver(function() {
    renderUpcomingTasks();
});

const upcomingTaskSource = document.getElementById("taskList");

if (upcomingTaskSource) {

    upcomingTaskObserver.observe(upcomingTaskSource, {
        childList: true,
        subtree: true
    });

}


// INITIAL DISPLAY

renderUpcomingTasks();
// =====================================
// TASKFLOW - ANALYTICS FUNCTIONALITY
// =====================================

const analyticsTotal = document.getElementById("analyticsTotal");
const analyticsCompleted = document.getElementById("analyticsCompleted");
const analyticsPending = document.getElementById("analyticsPending");
const completionRate = document.getElementById("completionRate");

const analyticsProgress = document.getElementById("analyticsProgress");

const categoryAnalytics = document.getElementById("categoryAnalytics");
const priorityAnalytics = document.getElementById("priorityAnalytics");


// CREATE ANALYTICS ROW

function createAnalyticsRow(label, count, total) {

    const percentage = total === 0
        ? 0
        : Math.round((count / total) * 100);

    const row = document.createElement("div");
    row.className = "analytics-row";

    const info = document.createElement("div");
    info.className = "analytics-row-info";

    const name = document.createElement("span");
    name.textContent = label;

    const value = document.createElement("span");
    value.textContent = `${count} Tasks (${percentage}%)`;

    info.appendChild(name);
    info.appendChild(value);

    const bar = document.createElement("div");
    bar.className = "analytics-row-bar";

    const fill = document.createElement("div");
    fill.className = "analytics-row-fill";
    fill.style.width = percentage + "%";

    bar.appendChild(fill);

    row.appendChild(info);
    row.appendChild(bar);

    return row;
}


// DISPLAY ANALYTICS

function renderAnalytics() {

    if (!analyticsTotal) return;

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = total - completed;

    // Calculate completion percentage

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    // Update overview cards

    analyticsTotal.textContent = total;

    analyticsCompleted.textContent = completed;

    analyticsPending.textContent = pending;

    completionRate.textContent = percentage + "%";

    // Update overall progress

    analyticsProgress.style.width = percentage + "%";


    // CATEGORY-WISE ANALYSIS

    categoryAnalytics.innerHTML = "";

    const categories = [
        "Personal",
        "Work",
        "Study",
        "Projects"
    ];

    categories.forEach(function(category) {

        const count = tasks.filter(function(task) {
            return (task.category || "Personal") === category;
        }).length;

        const row = createAnalyticsRow(
            category,
            count,
            total
        );

        categoryAnalytics.appendChild(row);

    });


    // PRIORITY-WISE ANALYSIS

    priorityAnalytics.innerHTML = "";

    const priorities = [
        "High",
        "Medium",
        "Low"
    ];

    priorities.forEach(function(priority) {

        const count = tasks.filter(function(task) {
            return (task.priority || "Medium") === priority;
        }).length;

        const row = createAnalyticsRow(
            priority + " Priority",
            count,
            total
        );

        priorityAnalytics.appendChild(row);

    });

}


// AUTOMATIC ANALYTICS UPDATE

const analyticsTaskSource = document.getElementById("taskList");

if (analyticsTaskSource) {

    const analyticsObserver = new MutationObserver(function() {

        renderAnalytics();

    });

    analyticsObserver.observe(analyticsTaskSource, {
        childList: true,
        subtree: true
    });

}


// INITIAL ANALYTICS DISPLAY

renderAnalytics();
// =====================================
// TASKFLOW - SETTINGS FUNCTIONALITY
// =====================================

// GET HTML ELEMENTS

const profileNameInput = document.getElementById("profileName");
const saveProfileBtn = document.getElementById("saveProfileBtn");

const settingsTheme = document.getElementById("settingsTheme");

const exportDataBtn = document.getElementById("exportDataBtn");
const importDataBtn = document.getElementById("importDataBtn");
const importFile = document.getElementById("importFile");

const resetAppBtn = document.getElementById("resetAppBtn");


// =====================================
// 1. PROFILE SETTINGS
// =====================================

// Load saved profile name

const savedProfileName = localStorage.getItem("taskflowProfileName");

if (savedProfileName && profileNameInput) {
    profileNameInput.value = savedProfileName;
}

// Save profile name

saveProfileBtn.addEventListener("click", function() {

    const name = profileNameInput.value.trim();

    if (name === "") {
        alert("Please enter your name!");
        return;
    }

    localStorage.setItem("taskflowProfileName", name);

    alert("Profile saved successfully!");

});


// =====================================
// 2. THEME SETTINGS
// =====================================

// Load current theme

if (settingsTheme) {

    settingsTheme.value =
        localStorage.getItem("taskflowTheme") || "light";

}

// Change theme

settingsTheme.addEventListener("change", function() {

    const selectedTheme = settingsTheme.value;

    document.documentElement.setAttribute(
        "data-theme",
        selectedTheme
    );

    localStorage.setItem("taskflowTheme", selectedTheme);

    const themeToggle = document.getElementById("themeToggle");

    if (themeToggle) {
        themeToggle.textContent =
            selectedTheme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode";
    }

});


// =====================================
// 3. EXPORT BACKUP
// =====================================

exportDataBtn.addEventListener("click", function() {

    const backupData = {

        appName: "TaskFlow",

        exportDate: new Date().toISOString(),

        tasks: tasks,

        notes: notes,

        profileName: localStorage.getItem("taskflowProfileName") || "",

        theme: localStorage.getItem("taskflowTheme") || "light"

    };

    const jsonData = JSON.stringify(backupData, null, 4);

    const blob = new Blob(
        [jsonData],
        { type: "application/json" }
    );

    const downloadURL = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = downloadURL;

    link.download = "TaskFlow-Backup.json";

    link.click();

    URL.revokeObjectURL(downloadURL);

    alert("Backup downloaded successfully!");

});


// =====================================
// 4. IMPORT BACKUP
// =====================================

importDataBtn.addEventListener("click", function() {

    importFile.click();

});

importFile.addEventListener("change", function(event) {

    const file = event.target.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = function(e) {

        try {

            const backup = JSON.parse(e.target.result);

            if (
                !backup ||
                backup.appName !== "TaskFlow" ||
                !Array.isArray(backup.tasks) ||
                !Array.isArray(backup.notes)
            ) {
                alert("Invalid TaskFlow backup file!");
                return;
            }

            const validTasks = backup.tasks.every(task =>
                task &&
                typeof task.id === "number" &&
                typeof task.title === "string" &&
                typeof task.completed === "boolean" &&
                typeof task.dueDate === "string"
            );

            const validNotes = backup.notes.every(note =>
                note &&
                typeof note.id === "number" &&
                typeof note.title === "string" &&
                typeof note.content === "string"
            );

            if (!validTasks || !validNotes) {
                alert("Backup data format is invalid!");
                return;
            }

            if (!confirm("Import backup? Current tasks and notes will be replaced.")) {
                return;
            }

            tasks = backup.tasks;
            notes = backup.notes;

            saveTasks();
            saveNotesToStorage();

            if (typeof backup.profileName === "string") {
                localStorage.setItem(
                    "taskflowProfileName",
                    backup.profileName
                );
            }

            if (backup.theme === "light" || backup.theme === "dark") {

                localStorage.setItem("taskflowTheme", backup.theme);

                document.documentElement.setAttribute(
                    "data-theme",
                    backup.theme
                );

            }

            alert("Backup imported successfully!");

            location.reload();

        } catch (error) {

            alert("Unable to import this file. Please select a valid backup.");

        }

    };

    reader.readAsText(file);

    importFile.value = "";

});


// =====================================
// 5. RESET APPLICATION
// =====================================

resetAppBtn.addEventListener("click", function() {

    const confirmation = confirm(
        "Are you sure? This will permanently delete all TaskFlow tasks, notes and profile settings saved in this browser."
    );

    if (!confirmation) return;

    localStorage.removeItem("tasks");

    localStorage.removeItem("taskflowNotes");

    localStorage.removeItem("taskflowProfileName");

    localStorage.removeItem("taskflowTheme");

    alert("TaskFlow data has been reset!");

    location.reload();

});