# Browser Client

The client is a separate Django project that serves templates and static files. It has no application models, does not connect to MySQL, and retrieves application data only through the backend API. Use Python 3.12 or newer with Django 6.x.

## Install and run

From this directory, create/activate a virtual environment and install dependencies:

```bash
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python manage.py runserver 127.0.0.1:8001
```

Run the backend API on `http://127.0.0.1:8000/` as well. Set `API_BASE_URL` in the environment if the API is hosted elsewhere; the default is `http://127.0.0.1:8000/api`.

Open `http://127.0.0.1:8001/` for the dashboard. The development API must allow the client origin `http://127.0.0.1:8001` in its CORS settings.

## Test

```bash
python manage.py check
python manage.py test
```
