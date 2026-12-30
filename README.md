# My Personal Diary

A private digital diary for daily tasks, courses, skills and goals. It looks and feels like a real diary, works on phone and laptop, and opens without internet.

**Tech:** React, Python (FastAPI), Supabase (PostgreSQL). Hosted on Netlify and Render.

## What it does

- Daily tasks and notes, with a week strip and page turning
- Courses, skills and goals with progress
- Search, backup and restore, light and dark colours
- Sync between devices, with entries encrypted before they leave the device

## How it works

```mermaid
flowchart LR
    A[React app in your browser] -->|saves first| B[(This device)]
    A -->|signs in| C[Supabase login]
    A -->|encrypted entries| D[Python API on Render]
    D -->|as the signed-in user| E[(Supabase database)]
```

1. Every change is saved on the device first, so writing never waits for the internet.
2. The browser encrypts each entry with your passphrase and sends it to the Python API.
3. The API checks your login and stores the entry. It never sees the passphrase or your writing.
4. Your other devices download the entry and unlock it.

## Run it on your laptop

You need Node.js, Python 3.11 and a free Supabase project.

1. **Database:** in Supabase, open the SQL Editor and run [supabase-setup.sql](Diary_project/database/supabase-setup.sql). Create one user, then turn off new sign-ups.
2. **API:** in `Diary_project/backend`, copy `.env.example` to `.env`, fill it in, and run:

   ```powershell
   py -3.11 -m venv venv
   .\venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   uvicorn main:app --reload --env-file .env
   ```

3. **App:** in `Diary_project/frontend`, copy `.env.example` to `.env`, fill it in, and run:

   ```powershell
   npm install
   npm run dev
   ```

4. Open http://localhost:5001

## Put it online

| | Render (API) | Netlify (app) |
|---|---|---|
| Folder | `Diary_project/backend` | `Diary_project/frontend` |
| Build | `pip install -r requirements.txt` | `npm run build` |
| Start or publish | `uvicorn main:app --host 0.0.0.0 --port $PORT` | `Diary_project/frontend/dist` |
| Settings | `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `FRONTEND_URL`, `PYTHON_VERSION` | `VITE_API_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` |

`FRONTEND_URL` must be the exact address of the Netlify site, with no `/` at the end.

## Security

- **Encryption:** AES-GCM, with a key made from the passphrase. A forgotten passphrase cannot be recovered.
- **Database:** Row Level Security lets each user reach only their own rows.
- **Keys:** only the Supabase publishable key is used. The API refuses to start with the secret key.
- **Not encrypted:** the copy saved in your own browser, and backup files. Lock your devices and keep backups private.

## Folders

```text
Diary/
├── docs/              Development plan and objectives
├── demo/              Version 1, kept as the design reference
└── Diary_project/
    ├── frontend/      React app
    ├── backend/       Python API
    └── database/      Supabase SQL
```

The plan, with a summary of each phase, is in [docs/PROJECT.md](docs/PROJECT.md).
