# Student Portfolio

A full-stack student portfolio app with a Django REST API and a Vite React frontend.

## Backend

```powershell
cd C:\Team\Student-Portfolio
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

Backend URL: `http://127.0.0.1:8000`

After building the frontend, Django also serves the portfolio UI at `http://127.0.0.1:8000`.

## Frontend

```powershell
cd C:\Team\Student-Portfolio\frontend
npm install
npm run dev -- --host 127.0.0.1 --port 3000
```

Frontend URL: `http://127.0.0.1:3000`

## API

- `POST /api/auth/register/`
- `POST /api/auth/login/`
- `POST /api/auth/token/refresh/`
- `GET/PATCH /api/auth/profile/`
- `GET/POST /api/projects/`
- `GET/PATCH/DELETE /api/projects/<id>/`

## Production

Use `.env.production.example` as a guide when hosting the app with HTTPS. Keep `DEBUG=False`, set a long random `SECRET_KEY`, update `ALLOWED_HOSTS`, and enable the secure cookie/HSTS settings.
