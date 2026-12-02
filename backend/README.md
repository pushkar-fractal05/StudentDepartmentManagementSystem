# Backend API

The backend owns the `Department` and `Student` models, validation, REST API, migrations, and MySQL connection. Use Python 3.12 or newer with Django 6.x.

## MySQL setup

Create the database and a MySQL user with access to it:

```sql
CREATE DATABASE student_management_db CHARACTER SET utf8mb4;
```

Set these variables in the ignored `backend/.env` file. Do not commit credentials:

```dotenv
DB_NAME=student_management_db
DB_USER=your_mysql_user
DB_PASSWORD=your_mysql_password
DB_HOST=127.0.0.1
DB_PORT=3306
```

## Install, migrate, and run

From this directory, create/activate a virtual environment and install dependencies:

```bash
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 127.0.0.1:8000
```

The API is served under `http://127.0.0.1:8000/api/`. Department and student CRUD endpoints, search/filter operations, department student lists, and the dashboard summary are documented in the Postman collection at the repository root.

## Test

With the MySQL service and configured database user available, run:

```bash
python manage.py check
python manage.py makemigrations --check --dry-run
python manage.py test
```

Django creates a temporary test database using the configured MySQL account. Grant the account permission to create/drop test databases, or configure a dedicated test database according to Django's MySQL test settings.
