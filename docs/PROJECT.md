# My Personal Diary: development plan

**Goal:** rebuild the working demo (`demo/diary-app/`) as a React app with a Python API, a real database and free hosting, while you learn how each part works.

## How we work in every phase
1. **Learn:** Claude explains the idea in simple words: what it is and why we need it.
2. **Do:** Claude gives the exact steps and commands. Sahil runs them.
3. **Check:** Sahil compares the result with "Done when". If something fails, we fix it together before moving on.
4. **Commit:** Sahil saves the working step in Git.
5. **Summary:** Claude sums up what was done and learned, and adds it to the phase log below.
6. **Ask:** Claude asks "Should I go for the next phase?" and waits for a yes.

**Addresses on the laptop:** React app `http://localhost:5001`, Python API `http://localhost:8000`.

**Where we work:** all development happens in `Diary_project/`. `demo/` is only for reference.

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
- 1.1 Create `Diary_project/frontend/` with Vite, and move over the demo's fonts, icons and colours
- 1.2 Cover and open/close, then the two-page layout and tabs
- 1.3 Daily page: add, tick, in progress, edit, delete with undo, notes, week strip, bring forward
- 1.4 Save to localStorage in the demo's entry format, so its backup files still work
- 1.5 Courses (lesson count), Skills (5 levels), Goals (target date)
- 1.6 Page turning, search, backup/restore, phone layout, dark colours
- **Learn:** components, props, state, effects, custom hooks
- **Done when:** it does what the demo does, side by side, and a refresh keeps your entries

## Phase 2: Database (Supabase)
- 2.1 Create the project; create your one user; turn off public sign-ups
- 2.2 Run `Diary_project/database/supabase-setup.sql`. The demo's docs mention this file, but it is missing, so we write it.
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
- 5.1 Render: root folder `Diary_project/backend`, set `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `FRONTEND_URL`
- 5.2 Netlify: base folder `Diary_project/frontend`, build `npm run build`, publish `dist`, set the three `VITE_` settings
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
- [x] Phase 0: Setup
- [x] Phase 1: React diary
- [x] Phase 2: Database
- [x] Phase 3: Python API
- [x] Phase 4: Connect everything
- [x] Phase 5: Go live
- [ ] Phase 6: Finish (in progress: security review, README and new book design done)

## Phase log
A short summary goes here after each phase.

### Phase 0: Setup (29 December 2026)
- **Done:** installed Node.js, started Git, made the first commit, pushed to GitHub, and organised the folders into `docs/` and `demo/`.
- **Learned:** a commit is a saved snapshot, `origin` is the GitHub copy, `push` uploads commits, and a merge joins two histories.
- **Problem solved:** GitHub had a README that the laptop didn't, so the push was rejected. Finishing the merge fixed it.

### Phase 1: React diary (29 December 2026)
- **Done:** cover, tabs and ruled pages; daily tasks and notes; courses, skills and goals; everything saved in the browser.
- **Learned:** components, props, state, lists, forms, effects and custom hooks.
- **Problem solved:** entries disappeared on refresh because they were only in the page's memory. Now each change is saved in `localStorage`.
- **Step 1.6, finished after Phase 4:** page turning, search, backup, phone layout, dark colours, arrow keys and swiping.

### Phase 2: Database (29 December 2026)
- **Done:** created the Supabase project, the `diary_entries` table with its security rules, and one login.
- **Learned:** tables, primary keys, triggers, Row Level Security, and the difference between the publishable and secret keys.
- **Checked:** security is on with 3 rules, visitors cannot read the table, and a signed-in user can.

### Phase 3: Python API (29 December 2026)
- **Done:** a FastAPI app that checks the login, checks the data, and reads and saves entries in Supabase. The React app moved to port 5001.
- **Learned:** virtual environments, tokens, GET and POST, status codes, CORS and automated tests.
- **Checked:** a real sign-in saved an entry and read it back, and requests without a real login get 401.

### Phase 4: Connect everything (29 December 2026)
- **Done:** sign-in, encryption with a passphrase, and automatic sync through the Python API.
- **Learned:** password versus passphrase, offline first, and how two changed copies of one entry are merged.
- **Checked:** sync works with the real account.

### Phase 5: Go live (30 December 2026)
- **Done:** the Python API runs on Render, the React app runs on Netlify, and the two are connected. The diary opens without internet.
- **Learned:** build and deploy, base and publish directories, environment variables on a host, public and private sites, and free plan limits.
- **Problem solved:** Netlify showed "Page not found" because the first deploy had no build settings, so it published the raw code. Creating the project again with the right settings fixed it.
- **Checked:** the live site opens in a private window and offline, the API accepts only the live site's address, sign-ups are off, and sync works on laptop and phone.
- **Remember:** a live Netlify deploy costs 15 credits. Put `[skip netlify]` in the commit message when only documents change.
