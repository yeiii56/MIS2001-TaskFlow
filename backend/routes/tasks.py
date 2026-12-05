"""任务相关的 REST API。"""

from datetime import date

from flask import Blueprint, jsonify, request

from db import get_cursor

tasks_bp = Blueprint("tasks", __name__)

PRIORITIES = ("low", "medium", "high")
STATUSES = ("todo", "in_progress", "done")

# 排序规则：截止日期近的在前；同日期时优先级高的在前
TASK_ORDER = """
    ORDER BY due_date ASC NULLS LAST,
             CASE priority
                 WHEN 'high' THEN 0
                 WHEN 'medium' THEN 1
                 ELSE 2
             END,
             id DESC
"""


def serialize_task(row):
    """把数据库行转换为前端可用的 JSON 结构。"""
    task = dict(row)
    if task.get("due_date"):
        task["due_date"] = task["due_date"].isoformat()
    if task.get("created_at"):
        task["created_at"] = task["created_at"].isoformat()
    if task.get("updated_at"):
        task["updated_at"] = task["updated_at"].isoformat()
    return task


def parse_task_payload(payload):
    """校验并规范化请求体，返回 (数据, 错误信息)。"""
    if not isinstance(payload, dict):
        return None, "请求体必须是 JSON 对象"

    errors = []
    data = {}

    title = str(payload.get("title") or "").strip()
    if not title:
        errors.append("任务标题不能为空")
    elif len(title) > 200:
        errors.append("任务标题不能超过 200 个字符")
    data["title"] = title

    description = payload.get("description") or ""
    if not isinstance(description, str):
        errors.append("任务描述必须是文本")
        description = ""
    data["description"] = description.strip()

    due_raw = payload.get("due_date")
    due_date = None
    if due_raw not in (None, ""):
        try:
            due_date = date.fromisoformat(str(due_raw))
        except ValueError:
            errors.append("截止日期格式应为 YYYY-MM-DD")
    data["due_date"] = due_date

    priority = payload.get("priority") or "medium"
    if priority not in PRIORITIES:
        errors.append("优先级必须是 low、medium 或 high")
    data["priority"] = priority

    status = payload.get("status") or "todo"
    if status not in STATUSES:
        errors.append("状态必须是 todo、in_progress 或 done")
    data["status"] = status

    if errors:
        return None, "；".join(errors)
    return data, None


@tasks_bp.get("/tasks")
def list_tasks():
    """任务列表，支持按状态和优先级筛选。"""
    status = request.args.get("status") or None
    priority = request.args.get("priority") or None

    if status and status not in STATUSES:
        return jsonify({"error": "无效的状态筛选值"}), 400
    if priority and priority not in PRIORITIES:
        return jsonify({"error": "无效的优先级筛选值"}), 400

    clauses = []
    params = []
    if status:
        clauses.append("status = %s")
        params.append(status)
    if priority:
        clauses.append("priority = %s")
        params.append(priority)

    sql = "SELECT * FROM tasks"
    if clauses:
        sql += " WHERE " + " AND ".join(clauses)
    sql += TASK_ORDER

    with get_cursor() as cursor:
        cursor.execute(sql, params)
        rows = cursor.fetchall()

    return jsonify([serialize_task(row) for row in rows])


@tasks_bp.post("/tasks")
def create_task():
    """新建任务。"""
    data, error = parse_task_payload(request.get_json(silent=True))
    if error:
        return jsonify({"error": error}), 400

    with get_cursor() as cursor:
        cursor.execute(
            """
            INSERT INTO tasks (title, description, due_date, priority, status)
            VALUES (%s, %s, %s, %s, %s)
            RETURNING *
            """,
            (
                data["title"],
                data["description"],
                data["due_date"],
                data["priority"],
                data["status"],
            ),
        )
        row = cursor.fetchone()

    return jsonify(serialize_task(row)), 201


@tasks_bp.put("/tasks/<int:task_id>")
def update_task(task_id):
    """更新任务。"""
    data, error = parse_task_payload(request.get_json(silent=True))
    if error:
        return jsonify({"error": error}), 400

    with get_cursor() as cursor:
        cursor.execute(
            """
            UPDATE tasks
               SET title = %s,
                   description = %s,
                   due_date = %s,
                   priority = %s,
                   status = %s,
                   updated_at = NOW()
             WHERE id = %s
            RETURNING *
            """,
            (
                data["title"],
                data["description"],
                data["due_date"],
                data["priority"],
                data["status"],
                task_id,
            ),
        )
        row = cursor.fetchone()

    if row is None:
        return jsonify({"error": "任务不存在"}), 404
    return jsonify(serialize_task(row))


@tasks_bp.delete("/tasks/<int:task_id>")
def delete_task(task_id):
    """删除任务。"""
    with get_cursor() as cursor:
        cursor.execute("DELETE FROM tasks WHERE id = %s RETURNING id", (task_id,))
        row = cursor.fetchone()

    if row is None:
        return jsonify({"error": "任务不存在"}), 404
    return "", 204
