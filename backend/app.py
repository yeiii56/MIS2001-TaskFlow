"""TaskFlow 后端入口。"""

import psycopg2
from flask import Flask, jsonify
from flask_cors import CORS

from config import Config
from routes.stats import stats_bp
from routes.tasks import tasks_bp


def create_app():
    app = Flask(__name__)
    app.json.ensure_ascii = False

    CORS(app, resources={r"/api/*": {"origins": Config.CORS_ORIGINS}})

    app.register_blueprint(tasks_bp, url_prefix="/api")
    app.register_blueprint(stats_bp, url_prefix="/api")

    @app.get("/api/health")
    def health():
        return jsonify({"status": "ok"})

    @app.errorhandler(psycopg2.OperationalError)
    def handle_db_error(_error):
        return (
            jsonify(
                {
                    "error": "无法连接数据库，请确认 PostgreSQL 已启动，"
                    "并检查 backend/.env 中的连接配置。"
                }
            ),
            503,
        )

    return app


app = create_app()

if __name__ == "__main__":
    app.run(host=Config.HOST, port=Config.PORT, debug=Config.DEBUG)
