/* 月历渲染：周一作为每周第一天。 */

const CalendarView = {
  /**
   * @param {Object} options
   * @param {HTMLElement} options.container 日历容器
   * @param {HTMLElement} options.titleEl 月份标题
   * @param {number} options.year 年份
   * @param {number} options.month 月份（0-11）
   * @param {Array} options.tasks 任务列表
   * @param {string|null} options.selectedDate 选中的日期（YYYY-MM-DD）
   */
  render({ container, titleEl, year, month, tasks, selectedDate }) {
    titleEl.textContent = `${MONTH_NAMES[month]} ${year}`;

    // 按截止日期对任务分组
    const tasksByDate = new Map();
    tasks.forEach((task) => {
      if (!task.due_date) return;
      if (!tasksByDate.has(task.due_date)) tasksByDate.set(task.due_date, []);
      tasksByDate.get(task.due_date).push(task);
    });

    const firstDay = new Date(year, month, 1);
    // 周一为一周起点：周日 (0) 偏移 6，周一 (1) 偏移 0
    const offset = (firstDay.getDay() + 6) % 7;
    const start = new Date(year, month, 1 - offset);
    const today = todayKey();

    const cells = [];
    for (let index = 0; index < 42; index += 1) {
      const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index);
      const key = dateKey(date);
      const dayTasks = tasksByDate.get(key) || [];
      const outside = date.getMonth() !== month;

      const classes = ["cal-cell"];
      if (outside) classes.push("is-outside");
      if (key === today) classes.push("is-today");
      if (key === selectedDate) classes.push("is-selected");

      const visibleTasks = dayTasks.slice(0, 3);
      const dots = visibleTasks
        .map((task) => `<span class="dot dot-${task.priority}"></span>`)
        .join("");
      const more = dayTasks.length > 3
        ? `<span class="cal-more">+${dayTasks.length - 3}</span>`
        : "";

      const titles = visibleTasks.map((task) => task.title).join(", ");
      const dateLabel = `${MONTH_NAMES[date.getMonth()]} ${date.getDate()}`;
      const tooltip = dayTasks.length
        ? `${dateLabel}: ${titles}${dayTasks.length > 3 ? " and more" : ""}`
        : dateLabel;

      cells.push(`
        <button type="button" class="${classes.join(" ")}" data-date="${key}"
                title="${escapeHtml(tooltip)}">
          <span class="cal-daynum">${date.getDate()}</span>
          ${dayTasks.length ? `<span class="cal-dots">${dots}${more}</span>` : ""}
        </button>
      `);
    }

    container.innerHTML = cells.join("");
  },
};
