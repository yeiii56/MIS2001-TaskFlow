# TaskFlow

A task management system built with **HTML / CSS / vanilla JavaScript + Flask + PostgreSQL**.

## Features

- Create, view, edit, and delete tasks (REST API + PostgreSQL persistence)
- Task fields: title, description, due date, priority (High / Medium / Low), and status (Pending / In Progress / Completed)
- Monthly calendar view that displays tasks by due date, with colored dots indicating priority
- Click a date in the calendar to view the tasks due that day
- Filter tasks by status and priority
- Task statistics: all tasks, pending, in progress, completed, and overdue
- Overdue task highlighting

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | HTML, CSS, vanilla JavaScript (no build step); Nginx for containerized delivery |
| Backend | Python Flask, REST API; Gunicorn for containerized runtime |
| Database | PostgreSQL 16 |
| Containerization | Docker Compose |
| CI | GitHub Actions |

## Project Structure

```text
taskflow/
├── .github/
│   └── workflows/
│       └── ci.yml              # GitHub Actions CI workflow
├── frontend/
│   ├── Dockerfile              # Nginx image build
│   ├── nginx.conf              # Static serving and /api reverse proxy
│   ├── .dockerignore
│   ├── index.html              # Page structure
│   ├── css/
│   │   └── style.css           # Page styles
│   └── js/
│       ├── api.js              # REST API client
│       ├── utils.js            # Date, escaping, and toast helpers
│       ├── calendar.js         # Monthly calendar rendering
│       ├── tasks.js            # Task list and task form
│       └── app.js              # App entry, state, and interactions
├── backend/
│   ├── Dockerfile              # Gunicorn runtime image
│   ├── .dockerignore
│   ├── app.py                  # Flask entry point and blueprint registration
│   ├── config.py               # Environment variable configuration
│   ├── db.py                   # PostgreSQL connection helper
│   ├── requirements.txt
│   ├── .env.example            # Local development environment template
│   └── routes/
│       ├── __init__.py
│       ├── tasks.py            # Task CRUD endpoints
│       └── stats.py            # Statistics endpoint
├── database/
│   └── init.sql                # Table and index initialization script
├── docker-compose.yml          # Frontend, backend, and database services
├── .env.docker.example         # Docker Compose environment template
├── .gitignore
└── README.md
```

Local `.env` files are intentionally omitted from this tree; they are ignored by Git.

## Requirements

- Python 3.9+
- PostgreSQL 12+
- A modern browser
- Two terminals: one for the backend and one for the frontend
- Docker Desktop with Docker Compose v2 (optional, for the containerized setup)

> On macOS / Linux, use `python3` instead of `python` if the `python` command is not available.

## Quick Start

All commands below start from the **project root directory** (`taskflow/`). The backend and frontend must run at the same time in two separate terminals.

### 1. Create the Database

Make sure PostgreSQL is running, then create the database and apply the schema from the project root.

On macOS / Linux (or Windows with PostgreSQL `bin` on `PATH`):

```bash
createdb -U postgres taskflow
psql -U postgres -d taskflow -f database/init.sql
```

On Windows (PowerShell), use `createdb.exe` and `psql.exe` from the PostgreSQL `bin` directory.

If the `bin` directory is not on `PATH`, use the full executable paths. The path below (`D:\Softs\PostgreSQL\19`) is an **example only**; replace both the installation directory and version with your own PostgreSQL installation:

```powershell
& "D:\Softs\PostgreSQL\19\bin\createdb.exe" -U postgres taskflow
& "D:\Softs\PostgreSQL\19\bin\psql.exe" -U postgres -d taskflow -f database\init.sql
```

If `createdb` reports that the database already exists, skip that command and run `psql` only. You can also execute `database/init.sql` with the pgAdmin Query Tool.

### 2. Configure Backend Environment Variables

From the project root, copy the template to `backend/.env`.

Windows (PowerShell):

```powershell
Copy-Item backend\.env.example backend\.env
```

macOS / Linux:

```bash
cp backend/.env.example backend/.env
```

Then edit `backend/.env` and fill in the connection details for your local PostgreSQL instance:

| Variable | Description | Example |
| --- | --- | --- |
| `DB_HOST` | PostgreSQL host | `localhost` |
| `DB_PORT` | PostgreSQL port | `5432` |
| `DB_NAME` | Database name; must match the database you created | `taskflow` |
| `DB_USER` | Database user | `postgres` |
| `DB_PASSWORD` | Password for that user; replace the placeholder with your own value | `your_database_password` |

Example `.env` content (placeholder password only):

```env
FLASK_HOST=127.0.0.1
FLASK_PORT=5000
FLASK_DEBUG=1

CORS_ORIGINS=*

DB_HOST=localhost
DB_PORT=5432
DB_NAME=taskflow
DB_USER=postgres
DB_PASSWORD=your_database_password
```

> **Important:** Never commit a real `.env` file or database password. Both `.env` and `backend/.env` are already excluded by `.gitignore`; do not use `git add -f` to force-add them, and never put real credentials in `.env.example`.

> **Debug mode:** Use `FLASK_DEBUG=1` for local development only. Set `FLASK_DEBUG=0` in any non-local deployment to avoid exposing the debugger and detailed error pages.

### 3. Start the Backend (Terminal 1)

From the project root:

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment.

Windows (PowerShell):

```powershell
.venv\Scripts\Activate.ps1
```

macOS / Linux:

```bash
source .venv/bin/activate
```

Then install the dependencies and start the backend:

```bash
pip install -r requirements.txt
python app.py
```

The backend listens on [http://127.0.0.1:5000](http://127.0.0.1:5000) by default. Keep this terminal running.

Verify the service from another terminal:

```bash
curl.exe http://127.0.0.1:5000/api/health
# {"status":"ok"}
```

> On Windows PowerShell 5.1, `curl` may be an alias for `Invoke-WebRequest`. Use `curl.exe` if you want to call the URL directly.

### 4. Start the Frontend (Terminal 2)

Open a **second terminal** at the project root, then start a static file server:

```bash
cd frontend
python -m http.server 5500
```

Open [http://127.0.0.1:5500](http://127.0.0.1:5500) in your browser. You can also use the VS Code Live Server extension.

> The frontend must be served over HTTP. Do not open `index.html` directly from the file system.

> If you change the backend port, update `API_BASE` in `frontend/js/api.js` to match.

Both services must be running at the same time:

| Service | Terminal | URL | Command |
| --- | --- | --- | --- |
| Flask API | Terminal 1 | [http://127.0.0.1:5000](http://127.0.0.1:5000) | `python app.py` |
| Static frontend | Terminal 2 | [http://127.0.0.1:5500](http://127.0.0.1:5500) | `python -m http.server 5500` |

The local development workflow above remains available and does not require Docker.

## Docker Deployment

The project can also run as three containers managed by Docker Compose. Docker Desktop must be running before you start.

| Service | Runtime | Internal Port | Host Access |
| --- | --- | --- | --- |
| frontend | Nginx | 80 | [http://localhost:8080](http://localhost:8080) |
| backend | Flask + Gunicorn | 5000 | Not published; reached through Nginx at `/api/` |
| db | PostgreSQL 16 Alpine | 5432 | Not published |

Only port 8080 is published to the host. Nginx serves the static frontend and proxies `/api/` requests to `http://backend:5000`. The backend connects to PostgreSQL through the Compose service name `db`.

### 1. Create the Docker Environment File

From the project root, copy the Docker environment template:

```powershell
Copy-Item .env.docker.example .env
```

On macOS / Linux, use `cp .env.docker.example .env` instead.

Then edit the root `.env` file:

- Set `POSTGRES_PASSWORD` to your own database password.
- Set `DB_PASSWORD` to the same value. The two passwords must match.
- Keep `DB_HOST=db` and `DB_PORT=5432`; these refer to the Compose database service.
- Keep `FLASK_DEBUG=0` for the containerized setup.

`POSTGRES_*` values configure the database container, while `DB_*` values configure the Flask container. `POSTGRES_DB` / `POSTGRES_USER` must also match `DB_NAME` / `DB_USER`.

> **Important:** Never commit the root `.env` file or a real password. It is excluded by `.gitignore`.

### 2. Start the Containers

```powershell
docker compose up --build -d
docker compose ps
```

Wait until the services are running and healthy, then open:

- Frontend: [http://localhost:8080](http://localhost:8080)
- Backend health: [http://localhost:8080/api/health](http://localhost:8080/api/health)

The backend and database ports are not exposed to the host. Browser requests use the relative `/api` path and are forwarded by Nginx.

### 3. Stop the Containers

```powershell
docker compose down
```

This stops and removes the containers and the Compose network, but keeps the named PostgreSQL Volume `postgres_data`. Task data is therefore preserved.

To delete the database Volume and all stored task data as well:

```powershell
docker compose down -v
```

> **Warning:** `docker compose down -v` permanently removes the database data in that Volume. Run it only when you intend to reset the database.

## GitHub Actions CI/CD

The workflow at `.github/workflows/ci.yml` runs on `ubuntu-latest` in the `build-and-test` job when:

- code is pushed to the `master` branch;
- a pull request targets the `master` branch.

The workflow performs the following steps:

1. Check out the repository.
2. Set up Python 3.11 and run `python -m compileall -q backend` to check Python syntax.
3. Set up Node.js 20 and run `node --check` on every JavaScript file in `frontend/js/`.
4. Validate the Compose configuration with `docker compose config --quiet`, using CI-only test environment variables.
5. Build and start the services with `docker compose up -d --build`.
6. Check the frontend at `http://localhost:8080/` and the backend health endpoint at `http://localhost:8080/api/health`, using curl retries to allow for startup time.
7. Always run `docker compose down -v` to remove the test containers and database Volume from the CI runner.

The workflow does not log in to Docker Hub, publish Docker images, or deploy the application. The CI database credentials are temporary test values, not real secrets.

## REST API

Base URL: `http://127.0.0.1:5000/api` for local development, or `http://localhost:8080/api` when running with Docker.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/tasks` | List tasks; supports `?status=todo` and `?priority=high` filters |
| POST | `/tasks` | Create a task |
| PUT | `/tasks/<id>` | Update a task |
| DELETE | `/tasks/<id>` | Delete a task |
| GET | `/stats` | Task statistics |
| GET | `/health` | Health check |

Example task JSON:

```json
{
  "id": 1,
  "title": "Finish MIS2001 assignment",
  "description": "Draft the requirements and build the prototype",
  "due_date": "2026-12-10",
  "priority": "high",
  "status": "todo",
  "created_at": "2026-12-04T10:00:00+08:00",
  "updated_at": "2026-12-04T10:00:00+08:00"
}
```

- `priority`: `low`, `medium`, or `high`
- `status`: `todo`, `in_progress`, or `done`
- `due_date`: `YYYY-MM-DD` or `null`

## Usage

- Each dot in the calendar represents a task, and its color indicates priority. A date shows up to three dots; additional tasks are indicated with `+N`.
- Click a date to show its tasks in the right-hand list. Click the same date again or click **View All** to clear the selection.
- **Add Task** pre-fills the currently selected date as the due date.
- Header statistics cover all tasks and are not affected by filters; the calendar and task list update together with the status and priority filters.
- Use **Edit** and **Delete** on a task card to update or remove a task. Deletion requires confirmation.

## Database Schema

The `tasks` table contains the following columns:

| Column | Type | Description |
| --- | --- | --- |
| id | SERIAL | Primary key |
| title | VARCHAR(200) | Task title |
| description | TEXT | Task description |
| due_date | DATE | Due date |
| priority | VARCHAR(10) | low / medium / high |
| status | VARCHAR(20) | todo / in_progress / done |
| created_at | TIMESTAMPTZ | Creation time |
| updated_at | TIMESTAMPTZ | Last update time |

## Troubleshooting

- **"Cannot connect to the database":** Make sure PostgreSQL is running and the database has been created. Check the host, port, database name, user, and password in `backend/.env`.
- **"Cannot connect to the backend":** Make sure Flask is running on `127.0.0.1:5000` and that `API_BASE` in `frontend/js/api.js` points to the same address.
- **Port already in use:** Change `FLASK_PORT` in `backend/.env`, then update `API_BASE` in `frontend/js/api.js` accordingly.
- **Docker Desktop is not running:** `docker compose` commands may fail with errors such as "Cannot connect to the Docker daemon". Start Docker Desktop, wait until it is running, and retry. You can verify with `docker info`.
- **Port 8080 is already in use:** Stop the process using that port, or change the left side of the `"8080:80"` mapping in `docker-compose.yml` and use the new URL. On Windows, `netstat -ano | findstr :8080` can help identify the process.
- **`POSTGRES_PASSWORD is required` or `DB_PASSWORD is required`:** Create the root `.env` from `.env.docker.example` and set both passwords. Compose refuses to start when either variable is missing.
- **The database still uses an old password after `.env` is changed:** PostgreSQL applies `POSTGRES_PASSWORD` only when it initializes an empty data directory. An existing `postgres_data` Volume keeps the original credentials. Either restore the old password in `.env`, or reset the database with `docker compose down -v` (this deletes all task data) and start the containers again.
- **View container logs:**

```powershell
docker compose logs
docker compose logs backend
docker compose logs db
```
