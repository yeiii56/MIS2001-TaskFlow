"""数据库连接工具。"""

from contextlib import contextmanager

import psycopg2
from psycopg2.extras import RealDictCursor

from config import Config


@contextmanager
def get_cursor():
    """获取一个字典游标，退出时自动提交/回滚并关闭连接。"""
    connection = psycopg2.connect(**Config.db_params())
    try:
        with connection.cursor(cursor_factory=RealDictCursor) as cursor:
            yield cursor
        connection.commit()
    except Exception:
        connection.rollback()
        raise
    finally:
        connection.close()
