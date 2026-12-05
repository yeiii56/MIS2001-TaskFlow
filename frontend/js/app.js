/* 应用入口：状态管理、数据加载与页面交互。 */

const state = {
  year: new Date().getFullYear(),
  month: new Date().getMonth(),
  selectedDate: todayKey(),
  filters: { status: "", priority: "" },
  tasks: [],
};

const elements = {
  calendarGrid: document.getElementById("calendar-grid"),
  calendarTitle: document.getElementById("calendar-title"),
  taskList: document.getElementById("task-list"),
  dayTitle: document.getElementById("day-title"),
  dayCount: document.getElementById("day-count"),
  showAllButton: document.getElementById("btn-show-all"),
  filterStatus: document.getElementById("filter-status"),
  filterPriority: document.getElementById("filter-priority"),
  todayChip: document.getElementById("today-chip"),
};

/* ---------- 数据加载 ---------- */

async function refreshData() {
  try {
    const [tasks, stats] = await Promise.all([
      TaskAPI.list(state.filters),
      TaskAPI.stats(),
    ]);
    state.tasks = tasks;
    renderStats(stats);
    renderCalendar();
    renderDayTasks();
  } catch (error) {
    showToast(error.message, "error");
    state.tasks = [];
    renderCalendar();
    elements.taskList.innerHTML =
      `<div class="empty-state"><p>${escapeHtml(error.message)}</p></div>`;
  }
}

/* ---------- 渲染 ---------- */

function renderStats(stats) {
  setStatValue("stat-total", stats.total);
  setStatValue("stat-todo", stats.todo);
  setStatValue("stat-progress", stats.in_progress);
  setStatValue("stat-done", stats.done);
  setStatValue("stat-overdue", stats.overdue);
  document
    .getElementById("stat-overdue-card")
    .classList.toggle("is-alert", stats.overdue > 0);
}

function setStatValue(id, value) {
  document.getElementById(id).textContent = value;
}

function renderCalendar() {
  CalendarView.render({
    container: elements.calendarGrid,
    titleEl: elements.calendarTitle,
    year: state.year,
    month: state.month,
    tasks: state.tasks,
    selectedDate: state.selectedDate,
  });
}

function renderDayTasks() {
  const tasks = state.selectedDate
    ? state.tasks.filter((task) => task.due_date === state.selectedDate)
    : state.tasks;

  elements.dayTitle.textContent = state.selectedDate
    ? formatDayTitle(state.selectedDate)
    : "All Tasks";
  elements.dayCount.textContent = tasks.length === 1
    ? "1 task"
    : `${tasks.length} tasks`;
  elements.showAllButton.hidden = !state.selectedDate;

  renderTaskList(elements.taskList, tasks, {
    emptyText: state.selectedDate
      ? 'No tasks for this day yet. Click "Add Task" to create one.'
      : 'No tasks yet. Click "Add Task" in the top right to get started.',
  });
}

/* ---------- 交互 ---------- */

function bindEvents() {
  document.getElementById("btn-new-task").addEventListener("click", () => {
    openTaskForm(null, state.selectedDate || todayKey());
  });

  document.getElementById("btn-prev-month").addEventListener("click", () => shiftMonth(-1));
  document.getElementById("btn-next-month").addEventListener("click", () => shiftMonth(1));

  document.getElementById("btn-today").addEventListener("click", () => {
    const now = new Date();
    state.year = now.getFullYear();
    state.month = now.getMonth();
    state.selectedDate = todayKey();
    renderCalendar();
    renderDayTasks();
  });

  elements.calendarGrid.addEventListener("click", handleDayClick);

  elements.filterStatus.addEventListener("change", () => {
    state.filters.status = elements.filterStatus.value;
    refreshData();
  });

  elements.filterPriority.addEventListener("change", () => {
    state.filters.priority = elements.filterPriority.value;
    refreshData();
  });

  elements.showAllButton.addEventListener("click", () => {
    state.selectedDate = null;
    renderCalendar();
    renderDayTasks();
  });

  elements.taskList.addEventListener("click", handleTaskAction);

  document.addEventListener("tasks:changed", refreshData);
}

function shiftMonth(delta) {
  const date = new Date(state.year, state.month + delta, 1);
  state.year = date.getFullYear();
  state.month = date.getMonth();
  renderCalendar();
}

function handleDayClick(event) {
  const cell = event.target.closest(".cal-cell");
  if (!cell) return;

  const key = cell.dataset.date;
  if (key === state.selectedDate) {
    // 再次点击同一天：取消选中，显示全部任务
    state.selectedDate = null;
  } else {
    state.selectedDate = key;
    const date = parseDateKey(key);
    state.year = date.getFullYear();
    state.month = date.getMonth();
  }

  renderCalendar();
  renderDayTasks();
}

async function handleTaskAction(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const card = button.closest(".task-card");
  const taskId = Number(card.dataset.id);
  const task = state.tasks.find((item) => item.id === taskId);
  if (!task) return;

  if (button.dataset.action === "edit") {
    openTaskForm(task);
    return;
  }

  const confirmed = window.confirm(`Delete task "${task.title}"?`);
  if (!confirmed) return;

  try {
    await TaskAPI.remove(taskId);
    showToast("Task deleted");
    refreshData();
  } catch (error) {
    showToast(error.message, "error");
  }
}

/* ---------- 初始化 ---------- */

function init() {
  elements.todayChip.textContent = formatFullDate(todayKey());
  bindEvents();
  renderCalendar();
  refreshData();
}

init();
