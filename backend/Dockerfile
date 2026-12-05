FROM python:3.11-slim

# 保持日志即时输出，并避免生成 .pyc 文件
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

# 先安装依赖，利用 Docker 层缓存
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 仅复制运行所需的应用代码；.env、.venv 等由 .dockerignore 排除
COPY app.py config.py db.py ./
COPY routes/ ./routes/

EXPOSE 5000

# 使用 Gunicorn 启动，不使用 Flask 开发服务器和 Debug 模式
CMD ["gunicorn", "--bind", "0.0.0.0:5000", "--workers", "2", "app:app"]
