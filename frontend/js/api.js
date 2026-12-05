/* 与 Flask 后端通信的 REST API 封装。 */

// 本地开发：前端运行在 5500，直接访问 5000 端口的 Flask。
// Docker：前端由 Nginx 提供，API 使用同源相对路径，由 Nginx 反向代理到 Flask。
const API_BASE = window.location.port === "5500"
  ? "http://127.0.0.1:5000/api"
  : "/api";

// 后端校验信息为中文，这里统一转换为英文展示
const ERROR_MESSAGE_MAP = {
  "任务标题不能为空": "Task title is required.",
  "任务标题不能超过 200 个字符": "Task title cannot exceed 200 characters.",
  "任务描述必须是文本": "Task description must be text.",
  "截止日期格式应为 YYYY-MM-DD": "Due date must use the YYYY-MM-DD format.",
  "优先级必须是 low、medium 或 high": "Priority must be low, medium, or high.",
  "状态必须是 todo、in_progress 或 done": "Status must be todo, in_progress, or done.",
  "请求体必须是 JSON 对象": "Request body must be a JSON object.",
  "无效的状态筛选值": "Invalid status filter.",
  "无效的优先级筛选值": "Invalid priority filter.",
  "任务不存在": "Task not found.",
};

const DB_ERROR_MESSAGE =
  "Cannot connect to the database. Please check the database service and environment configuration.";

function translateErrorMessage(message) {
  if (!message) return "Request failed. Please try again.";
  if (message.includes("无法连接数据库")) return DB_ERROR_MESSAGE;
  if (ERROR_MESSAGE_MAP[message]) return ERROR_MESSAGE_MAP[message];
  // 后端若返回未收录的中文提示，回退为通用英文提示
  if (/[\u4e00-\u9fff]/.test(message)) return "Request failed. Please try again.";
  return message;
}

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch (error) {
    throw new Error("Cannot connect to the backend. Please make sure Flask is running.");
  }

  if (response.status === 204) return null;

  let data = null;
  try {
    data = await response.json();
  } catch (error) {
    data = null;
  }

  if (!response.ok) {
    const message = data && data.error
      ? translateErrorMessage(data.error)
      : `Request failed (HTTP ${response.status}).`;
    throw new Error(message);
  }
  return data;
}

const TaskAPI = {
  list(filters = {}) {
    const params = new URLSearchParams();
    if (filters.status) params.set("status", filters.status);
    if (filters.priority) params.set("priority", filters.priority);
    const query = params.toString();
    return request(`/tasks${query ? `?${query}` : ""}`);
  },

  create(payload) {
    return request("/tasks", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  update(id, payload) {
    return request(`/tasks/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  remove(id) {
    return request(`/tasks/${id}`, { method: "DELETE" });
  },

  stats() {
    return request("/stats");
  },
};
