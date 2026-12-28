# My Personal Diary: development plan

**Goal:** rebuild the working demo (`diary-app/`) as a React app with a Python API, a real database and free hosting, while you learn how each part works.

## How we work in every phase
1. **Learn:** Claude explains the idea in simple words: what it is and why we need it.
2. **Do:** Claude gives the exact steps and commands. Sahil runs them.
3. **Check:** Sahil compares the result with "Done when". If something fails, we fix it together before moving on.
4. **Commit:** Sahil saves the working step in Git.
5. **Summary:** Claude sums up what was done and learned, and adds it to the phase log below.
6. **Ask:** Claude asks "Should I go for the next phase?" and waits for a yes.

## Tech we use
- **React + Vite** (JavaScript): the diary you see
- **Python + FastAPI**: the API that checks the login and the data
- **Supabase**: PostgreSQL database and email login
- **localStorage + Web Crypto**: instant offline saving, and encryption with your passphrase
- **GitHub**: keeps the code. **Netlify** hosts React, **Render** hosts Python

## How the parts connect
```mermaid
flowchart LR
    N[Netlify] -->|1. sends the React app| B[Browser]
    B -->|2. email + password| A[Supabase Auth]
    A -->|3. login token| B
    B -->|4. encrypted entry + token| P[FastAPI on Render]
    P -->|5. checks token| A
    P -->|6. save or read| D[(Supabase PostgreSQL)]
```

## How the user moves through it
```mermaid
flowchart TD
    A[Open link] --> B[Cover: Open diary] --> C[Today's page]
    C --> D[Daily / Courses / Skills / Goals]
    D --> E[Write or tick a line] --> F[Saved on this device at once]
    F --> G{Sync on and online?}
    G -->|No| H[Stays on device, sent later]
    G -->|Yes| I[Encrypt, then send to API] --> J[Database] --> K[Other device pulls and unlocks it]
```

## Phase 0: Setup
- 0.1 Install Node.js LTS (missing now). Git, VS Code and Python 3.11 are already there.
- 0.2 Turn the project folder into a Git repository
- 0.3 Make the first commit
- 0.4 Create a **private** GitHub repository and push to it
- **Learn:** terminal, npm, commits, why `.env` files never go to GitHub
- **Done when:** `node -v` works and the first commit is on GitHub

## Phase 1: React diary, on your laptop only
- 1.1 Create `frontend/` with Vite, and move over the demo's fonts, icons and colours
- 1.2 Cover and open/close, then the two-page layout and tabs
- 1.3 Daily page: add, tick, in progress, edit, delete with undo, notes, week strip, bring forward
- 1.4 Save to localStorage in the demo's entry format, so its backup files still work
- 1.5 Courses (lesson count), Skills (5 levels), Goals (target date)
- 1.6 Page turning, search, backup/restore, phone layout, dark colours
- **Learn:** components, props, state, effects, custom hooks
- **Done when:** it does what the demo does, side by side, and a refresh keeps your entries

## Phase 2: Database (Supabase)
- 2.1 Create the project; create your one user; turn off public sign-ups
- 2.2 Run `database/supabase-setup.sql`. The demo's docs mention this file, but it is missing, so we write it.
- One table, `diary_entries`: `user_id`, `id`, `data` (encrypted text), `m` (time changed), `rev` (save order)
- **Learn:** tables, primary keys, SQL, triggers, Row Level Security, publishable and secret keys
- **Done when:** the table exists and a visitor who is not signed in can read nothing
- Note: new Supabase tables now need an explicit `GRANT`, so our SQL includes it.

## Phase 3: Python API, on your laptop
- 3.1 `GET /health`, then try it on FastAPI's automatic `/docs` page
- 3.2 `auth.py`: check the login token
- 3.3 `GET /entries?since=` and `POST /entries` (the newest copy wins)
- 3.4 CORS, clear error messages and automated tests
- **Learn:** HTTP, status codes, JSON, tokens, validation, virtual environments, testing
- **Done when:** tests pass and a request without a real login gets 401

## Phase 4: Connect everything
- 4.1 Sign-in screen with Supabase Auth
- 4.2 Encryption: passphrase to key to locked entry (AES-GCM, as in the demo)
- 4.3 Sync: pull, merge, send, retry when back online
- **Learn:** the full journey of one entry, and offline-first design
- **Done when:** a task written in one browser appears in another, and Supabase shows only scrambled text

## Phase 5: Go live
- 5.1 Render: root folder `backend`, set `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `FRONTEND_URL`
- 5.2 Netlify: base folder `frontend`, build `npm run build`, publish `dist`, set the three `VITE_` settings
- 5.3 Put the real Netlify address in Render's `FRONTEND_URL`, and add security headers and offline support
- **Learn:** builds, environment variables, automatic deploys, reading deploy logs
- **Done when:** the link works on your phone and laptop, and opens with no internet

## Phase 6: Finish
- Test on real devices, review security, write the README, take a first backup
- **Done when:** you have used it for a week and fixed what annoyed you

## Limits to remember
- **Netlify:** 300 credits a month and 15 per live deploy, so about 20 at most. We test locally and push finished steps.
- **Render:** sleeps after 15 minutes and takes about a minute to wake. Writing still works because the device saves first.
- **Supabase:** pauses after about a week of little use. You resume it from the dashboard.
- **Passphrase:** if you forget it, nobody can unlock the online copy. Backup files are not encrypted.

## Status
- [ ] Phase 0: Setup
- [ ] Phase 1: React diary
- [ ] Phase 2: Database
- [ ] Phase 3: Python API
- [ ] Phase 4: Connect everything
- [ ] Phase 5: Go live
- [ ] Phase 6: Finish

The files in `database/` and `backend/` are untested drafts until Phases 2 and 3.

## Phase log
A short summary goes here after each phase.
