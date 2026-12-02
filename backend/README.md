# Backend API

The backend owns the `Department` and `Student` models, validation, REST API, migrations, and MySQL connection. Use Python 3.12 or newer with Django 6.x.

## MySQL setup

Create the project database and a dedicated MySQL account. Run these statements
in the MySQL shell as an administrator, replacing the example password with a
strong password of your own:

```sql
CREATE DATABASE student_management_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

CREATE USER 'student_admin'@'localhost'
IDENTIFIED BY 'replace-with-a-strong-password';

GRANT ALL PRIVILEGES ON student_management_db.*
TO 'student_admin'@'localhost';

FLUSH PRIVILEGES;
SHOW DATABASES;
EXIT;
```

Test that the account can connect and select the database:

```bash
mysql -u student_admin -p
```

Enter the password you chose, then run:

```sql
USE student_management_db;
EXIT;
```

Create `backend/.env` with the following settings, using that same password.
This file is ignored by Git; never push it to GitHub:

```dotenv
DB_NAME=student_management_db
DB_USER=student_admin
DB_PASSWORD=replace-with-the-password-you-chose
DB_HOST=localhost
DB_PORT=3306
```

Keep the real password only in your local `.env`, not in this README or other
tracked files.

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
