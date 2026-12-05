"""后端配置：所有敏感信息均通过环境变量读取，不硬编码。"""

import os
from pathlib import Path

from dotenv import load_dotenv

# 始终加载 backend/.env，无论从哪个目录启动服务
BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")


class Config:
    """应用与数据库配置。"""

    HOST = os.getenv("FLASK_HOST", "127.0.0.1")
    PORT = int(os.getenv("FLASK_PORT", "5000"))
    DEBUG = os.getenv("FLASK_DEBUG", "1") == "1"

    # 允许跨域访问的前端地址，本地开发默认允许所有来源
    CORS_ORIGINS = os.getenv("CORS_ORIGINS", "*")

    DB_HOST = os.getenv("DB_HOST", "localhost")
    DB_PORT = int(os.getenv("DB_PORT", "5432"))
    DB_NAME = os.getenv("DB_NAME", "taskflow")
    DB_USER = os.getenv("DB_USER", "postgres")
    DB_PASSWORD = os.getenv("DB_PASSWORD", "")

    @classmethod
    def db_params(cls):
        """psycopg2 连接参数。"""
        return {
            "host": cls.DB_HOST,
            "port": cls.DB_PORT,
            "dbname": cls.DB_NAME,
            "user": cls.DB_USER,
            "password": cls.DB_PASSWORD,
        }
