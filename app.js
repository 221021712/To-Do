const API_URL = "https://to-do-list-ww9a.onrender.com";

// --- Screen references ---
const addTaskScreen = document.getElementById("add-task-screen");
const deletedScreen = document.getElementById("deleted-tasks-screen");
const screens = document.querySelectorAll(".screen");

const saveBtn = document.getElementById("save-task-btn");
const input = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const deletedList = document.getElementById("deleted-list");
const deletedIcon = document.getElementById("deleted-icon");

// --- Switch screens ---
deletedIcon.addEventListener("click", () => {
  screens.forEach(s => s.classList.remove("active"));
  deletedScreen.classList.add("active");
  loadDeleted();
});

function showAddTaskScreen() {
  screens.forEach(s => s.classList.remove("active"));
  addTaskScreen.classList.add("active");
  loadTasks();
}

// --- Add Task ---
saveBtn.addEventListener("click", async () => {
  const title = input.value.trim();
  if (!title) return;

  await fetch(`${API_URL}/tasks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });

  input.value = "";
  loadTasks();
});

// --- Load Tasks into Add Task screen ---
async function loadTasks() {
  const res = await fetch(`${API_URL}/tasks`);
  const tasks = await res.json();

  taskList.innerHTML = "";

  if (tasks.length === 0) {
    taskList.innerHTML = "<p>(No tasks yet)</p>";
    return;
  }

  tasks.forEach(({ id, title }) => {
    const taskItem = document.createElement("div");
    taskItem.classList.add("task-item");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";

    const span = document.createElement("span");
    span.classList.add("task-text");
    span.textContent = title;

    const deleteBtn = document.createElement("button");
    deleteBtn.innerHTML = "🗑️"; 
    deleteBtn.classList.add("delete-btn");

    deleteBtn.addEventListener("click", async () => {
      await fetch(`${API_URL}/tasks/${id}`, { method: "DELETE" });
      loadTasks();
      loadDeleted();
    });

    taskItem.appendChild(checkbox);
    taskItem.appendChild(span);
    taskItem.appendChild(deleteBtn);

    taskList.appendChild(taskItem);
  });
}

// --- Load Deleted Tasks ---
async function loadDeleted() {
  const res = await fetch(`${API_URL}/deleted`);
  const tasks = await res.json();

  deletedList.innerHTML = "";

  if (tasks.length === 0) {
    deletedList.innerHTML = "<p>(No deleted tasks)</p>";
    return;
  }
const backBtn = document.getElementById("back-btn");

backBtn.addEventListener("click", () => {
  showAddTaskScreen();
});

  tasks.forEach(({ id, title }) => {
    const taskItem = document.createElement("div");
    taskItem.classList.add("task-item");

    const span = document.createElement("span");
    span.classList.add("task-text");
    span.textContent = title;

    const restoreBtn = document.createElement("button");
    restoreBtn.textContent = "Restore";
    restoreBtn.classList.add("delete-btn");
    restoreBtn.style.background = "#00a99d"; // make restore green

    restoreBtn.addEventListener("click", async () => {
      await fetch(`${API_URL}/tasks/restore`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      loadTasks();
      loadDeleted();
      showAddTaskScreen();
    });

    taskItem.appendChild(span);
    taskItem.appendChild(restoreBtn);

    deletedList.appendChild(taskItem);
  });
}

// --- Initial Load ---
showAddTaskScreen();
