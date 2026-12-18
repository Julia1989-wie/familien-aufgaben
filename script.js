"use strict";

const STORAGE_KEY = "familien-aufgaben";

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const addTaskButton = document.getElementById("add-task-button");
const taskList = document.getElementById("task-list");
const taskStatus = document.getElementById("task-status");

let tasks = loadTasks();

function isValidTask(task) {
  return Boolean(
    task &&
    typeof task === "object" &&
    typeof task.id === "string" &&
    typeof task.text === "string" &&
    typeof task.done === "boolean"
  );
}

function loadTasks() {
  try {
    const savedTasks = localStorage.getItem(STORAGE_KEY);
    if (savedTasks === null) {
      return [];
    }

    const parsedTasks = JSON.parse(savedTasks);
    if (!Array.isArray(parsedTasks)) {
      return [];
    }

    return parsedTasks
      .filter(isValidTask)
      .map((task) => ({
        id: task.id,
        text: task.text.trim().slice(0, 120),
        done: task.done
      }))
      .filter((task) => task.text.length > 0);
  } catch (error) {
    console.warn("Gespeicherte Aufgaben konnten nicht geladen werden.", error);
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    taskStatus.textContent = "Die Aufgaben konnten nicht gespeichert werden.";
    console.error("Aufgaben konnten nicht im LocalStorage gespeichert werden.", error);
  }
}

function createTaskId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function createDeleteIcon() {
  const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("aria-hidden", "true");

  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute(
    "d",
    "M9 3h6l1 2h4v2H4V5h4l1-2Zm-3 6h12l-1 12H7L6 9Zm3 2v7h2v-7H9Zm4 0v7h2v-7h-2Z"
  );
  icon.append(path);
  return icon;
}

function renderTasks() {
  taskList.replaceChildren();

  if (tasks.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.className = "empty-state";
    emptyItem.textContent = "Noch keine Aufgaben. Füge eine neue Aufgabe hinzu!";
    taskList.append(emptyItem);
  }

  tasks.forEach((task) => {
    const item = document.createElement("li");
    item.className = "task-item";
    item.dataset.taskId = task.id;
    if (task.done) {
      item.classList.add("is-done");
    }

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = task.done;
    checkbox.setAttribute("aria-label", `${task.done ? "Erledigte Aufgabe" : "Aufgabe"}: ${task.text}`);

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.text;

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-button";
    deleteButton.setAttribute("aria-label", `Aufgabe löschen: ${task.text}`);
    deleteButton.append(createDeleteIcon());

    checkbox.addEventListener("change", () => {
      task.done = checkbox.checked;
      saveTasks();
      renderTasks();
      taskStatus.textContent = task.done
        ? `„${task.text}“ wurde erledigt.`
        : `„${task.text}“ wurde wieder geöffnet.`;
    });

    deleteButton.addEventListener("click", () => {
      tasks = tasks.filter((existingTask) => existingTask.id !== task.id);
      saveTasks();
      renderTasks();
      taskStatus.textContent = `„${task.text}“ wurde gelöscht.`;
    });

    item.append(checkbox, text, deleteButton);
    taskList.append(item);
  });

  taskStatus.textContent = tasks.length === 0
    ? ""
    : `${tasks.length} ${tasks.length === 1 ? "Aufgabe" : "Aufgaben"} gespeichert`;
}

addTaskButton.addEventListener("click", () => {
  taskForm.hidden = !taskForm.hidden;
  if (!taskForm.hidden) {
    taskInput.focus();
  }
});

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = taskInput.value.trim();
  if (text.length === 0) {
    taskInput.focus();
    return;
  }

  tasks.push({
    id: createTaskId(),
    text: text.slice(0, 120),
    done: false
  });
  taskInput.value = "";
  taskForm.hidden = true;
  saveTasks();
  renderTasks();
  taskStatus.textContent = `„${text.slice(0, 120)}“ wurde hinzugefügt.`;
  addTaskButton.focus();
});

renderTasks();
