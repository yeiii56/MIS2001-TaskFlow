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
| Frontend | HTML, CSS, vanilla JavaScript (no build step) |
| Backend | Python Flask, REST API |
| Database | PostgreSQL |

## Project Structure

```text
taskflow/
├── frontend/
│   ├── index.html          # Page structure
│   ├── css/
│   │   └── style.css       # Page styles
│   └── js/
│       ├── api.js          # REST API client
│       ├── utils.js        # Date, escaping, and toast helpers
│       ├── calendar.js     # Monthly calendar rendering
│       ├── tasks.js        # Task list and task form
│       └── app.js          # App entry, state, and interactions
├── backend/
│   ├── app.py              # Flask entry point and blueprint registration
│   ├── config.py           # Environment variable configuration
│   ├── db.py               # PostgreSQL connection helper
│   ├── requirements.txt
│   ├── .env.example        # Environment variable template
│   └── routes/
│       ├── tasks.py        # Task CRUD endpoints
│       └── stats.py        # Statistics endpoint
├── database/
│   └── init.sql            # Table and index initialization script
├── .gitignore
└── README.md
```

## Requirements

- Python 3.9+
- PostgreSQL 12+
- A modern browser
- Two terminals: one for the backend and one for the frontend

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

## REST API

Base URL: `http://127.0.0.1:5000/api`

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
