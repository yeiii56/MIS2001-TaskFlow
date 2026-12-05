/* 任务列表渲染与任务表单。 */

const STATUS_META = {
  todo: { label: "Pending", className: "status-todo" },
  in_progress: { label: "In Progress", className: "status-progress" },
  done: { label: "Completed", className: "status-done" },
};

const PRIORITY_META = {
  high: { label: "High", className: "priority-high" },
  medium: { label: "Medium", className: "priority-medium" },
  low: { label: "Low", className: "priority-low" },
};

function renderTaskList(container, tasks, { emptyText }) {
  if (!tasks.length) {
    container.innerHTML = `<div class="empty-state"><p>${escapeHtml(emptyText)}</p></div>`;
    return;
  }
  container.innerHTML = tasks.map(taskCardHtml).join("");
}

function taskCardHtml(task) {
  const status = STATUS_META[task.status] || STATUS_META.todo;
  const priority = PRIORITY_META[task.priority] || PRIORITY_META.medium;
  const overdue = Boolean(
    task.due_date && task.status !== "done" && task.due_date < todayKey()
  );
  const dueText = task.due_date
    ? `Due ${formatDueDate(task.due_date)}`
    : "No due date";

  return `
    <article class="task-card ${priority.className}" data-id="${task.id}">
      <div class="task-head">
        <h4 class="task-title">${escapeHtml(task.title)}</h4>
        <span class="badge ${status.className}">${status.label}</span>
      </div>
      ${task.description ? `<p class="task-desc">${escapeHtml(task.description)}</p>` : ""}
      <div class="task-foot">
        <div class="task-meta ${overdue ? "is-overdue" : ""}">
          <span class="badge badge-priority ${priority.className}">${priority.label} priority</span>
          <span>${overdue ? "Overdue · " : ""}${escapeHtml(dueText)}</span>
        </div>
        <div class="task-actions">
          <button type="button" class="text-btn" data-action="edit">Edit</button>
          <button type="button" class="text-btn danger" data-action="delete">Delete</button>
        </div>
      </div>
    </article>
  `;
}

/* ---------- 任务表单 ---------- */

function openTaskForm(task = null, presetDate = null) {
  const modal = document.getElementById("task-modal");
  const form = document.getElementById("task-form");

  form.reset();
  form.dataset.taskId = task ? String(task.id) : "";

  document.getElementById("modal-title").textContent = task ? "Edit Task" : "Add Task";
  document.getElementById("task-title").value = task ? task.title : "";
  document.getElementById("task-description").value = task ? task.description || "" : "";
  document.getElementById("task-due-date").value = task
    ? task.due_date || ""
    : presetDate || "";
  document.getElementById("task-priority").value = task ? task.priority : "medium";
  document.getElementById("task-status").value = task ? task.status : "todo";

  setFormError("");
  modal.hidden = false;
  document.body.classList.add("modal-open");
  window.setTimeout(() => document.getElementById("task-title").focus(), 0);
}

function closeTaskForm() {
  document.getElementById("task-modal").hidden = true;
  document.body.classList.remove("modal-open");
}

function setFormError(message) {
  const element = document.getElementById("form-error");
  element.textContent = message;
  element.hidden = !message;
}

function readTaskForm() {
  return {
    title: document.getElementById("task-title").value.trim(),
    description: document.getElementById("task-description").value.trim(),
    due_date: document.getElementById("task-due-date").value || null,
    priority: document.getElementById("task-priority").value,
    status: document.getElementById("task-status").value,
  };
}

async function handleTaskSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const taskId = form.dataset.taskId;
  const payload = readTaskForm();

  if (!payload.title) {
    setFormError("Please enter a task title.");
    return;
  }

  const saveButton = document.getElementById("btn-save-task");
  saveButton.disabled = true;

  try {
    if (taskId) {
      await TaskAPI.update(taskId, payload);
      showToast("Task updated");
    } else {
      await TaskAPI.create(payload);
      showToast("Task created");
    }
    closeTaskForm();
    document.dispatchEvent(new CustomEvent("tasks:changed"));
  } catch (error) {
    setFormError(error.message);
  } finally {
    saveButton.disabled = false;
  }
}

document.getElementById("task-form").addEventListener("submit", handleTaskSubmit);

document.querySelectorAll("[data-close-modal]").forEach((element) => {
  element.addEventListener("click", closeTaskForm);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !document.getElementById("task-modal").hidden) {
    closeTaskForm();
  }
});
