"""任务统计 API。"""

from flask import Blueprint, jsonify

from db import get_cursor

stats_bp = Blueprint("stats", __name__)


@stats_bp.get("/stats")
def get_stats():
    """返回整体任务统计信息。"""
    with get_cursor() as cursor:
        cursor.execute(
            """
            SELECT
                COUNT(*) AS total,
                COUNT(*) FILTER (WHERE status = 'todo') AS todo,
                COUNT(*) FILTER (WHERE status = 'in_progress') AS in_progress,
                COUNT(*) FILTER (WHERE status = 'done') AS done,
                COUNT(*) FILTER (
                    WHERE due_date < CURRENT_DATE AND status <> 'done'
                ) AS overdue,
                COUNT(*) FILTER (WHERE due_date = CURRENT_DATE) AS due_today
            FROM tasks
            """
        )
        row = cursor.fetchone()

    return jsonify({key: int(value) for key, value in row.items()})
