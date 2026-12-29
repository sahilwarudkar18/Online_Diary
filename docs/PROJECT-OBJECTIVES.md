# My Personal Diary

A private digital diary for my daily tasks, courses, skills and goals.

**Created by:** Sahil Warudkar, AI & Cyber Security Engineer  
**Type:** Personal mini project  
**Tech:** React, Python (FastAPI), Supabase (PostgreSQL)  
**Hosting:** Netlify and Render, both on free plans

## How I got this idea

I keep a diary at the office. Every day I write down my work in it: this has to be done, that has to be done. Writing it by hand and ticking things off keeps my work clear.

But it is an office diary, so I can't write personal things in it. I had no place for:

- the skills I want to learn
- the courses I am enrolled in
- my personal goals

So I thought: why not make a similar diary for myself, but a virtual one? It should look and feel like a real diary. I open it, write on the page, and tick what I have finished. If it looks good, I will enjoy opening it and keep using it.

## Main objective

To have one personal diary, separate from office work, where I can plan what I want to learn, see my progress, and open it anytime, anywhere, for free.

## Objectives

1. **Keep personal and office life separate.** My own learning gets its own place.
2. **Feel like a real diary.** It has a cover that opens, ruled pages, handwriting and turning pages.
3. **Plan every day.** I write what I want to complete today.
4. **See my status clearly.** Each task is not started, in progress or completed.
5. **Finish the courses I start.** I track how many lessons are done out of the total.
6. **Know my skill level.** I mark each skill from Beginner to Expert.
7. **Work towards goals.** Each goal can have a target date.
8. **Use it anywhere.** It opens on both my phone and my laptop.
9. **Spend nothing.** I don't need to buy a server or a domain name.
10. **Keep it independent and private.** It runs on my own accounts, and my entries belong to me.

## Problems it solves

| Problem | How the diary solves it |
|---|---|
| I can't write personal things in my office diary | A separate diary only for me |
| Learning plans stay in my head | A page for each day where I write them down |
| I can't see what is finished and what is pending | Ticks, "In progress" marks and a daily count |
| Unfinished tasks get forgotten | They can be brought forward to today |
| Courses are left halfway | A lesson count and progress bar for each course |
| I don't know if a skill is improving | Five skill levels |
| A paper diary stays in one place | One link that opens on any device |
| Ordinary to-do apps are not interesting to me | A design that looks like a real diary |

## Technology

| Layer | Technology | Why I chose it |
|---|---|---|
| **Frontend** (what I see) | React with Vite, HTML and CSS | Builds the diary from small reusable parts: cover, page, task, course |
| **Backend** (the middle layer) | Python with FastAPI | Checks who is asking, checks the data, and talks to the database |
| **Database** | Supabase (PostgreSQL) | Stores all diary entries in a table called `diary_entries` |
| **Login** | Supabase Auth | Signs me in with email and password |
| **On-device storage** | Browser storage | Saves instantly, even without internet |
| **Encryption** | Web Crypto (AES-GCM) in the browser | Locks entries before they leave my device |
| **Code** | GitHub | Keeps the code, and updates both hosts when I push a change |

## Hosting

Netlify can host the React app, but it does not run a Python server. So the Python part needs its own free host.

| Part | Hosted on | Example address | Free plan note |
|---|---|---|---|
| React app | **Netlify** | `https://my-diary.netlify.app` | 300 credits a month, enough for personal use |
| Python API | **Render** | `https://my-diary-api.onrender.com` | Sleeps after 15 minutes without use, then takes about a minute to wake |
| Database and login | **Supabase** | `https://abcd1234.supabase.co` | 500 MB, pauses after about a week with too little activity |

I don't need to buy a server or a domain. The sleeping backend does not stop me from writing, because every entry is saved on my device first and synced when the backend wakes up.

## How everything connects

```mermaid
flowchart LR
    N[Netlify] -->|1. gives the React app| B[My browser]
    B -->|2. sign in| A[Supabase Auth]
    A -->|3. login token| B
    B -->|4. locked entry + token| P[Python FastAPI on Render]
    P -->|5. save or read| D[(Supabase PostgreSQL)]
```

**When I write a task:**

1. I open my link, and Netlify sends the React app to my browser.
2. I sign in. Supabase checks my password and gives React a login token.
3. I write "Learn AWS". React saves it on my device straight away.
4. React locks it with my passphrase and sends it to the Python API with my token.
5. Python checks that the token is real and that the data is correct.
6. Python saves it in the Supabase database, which lets me reach only my own rows.

**When I open my phone:** React asks Python for my entries, Python reads them from Supabase, and my passphrase unlocks them on the phone.

### What connects each part

Each part only needs the address of the next one:

| Setting | Where I put it | What it does |
|---|---|---|
| `VITE_API_URL` | Netlify | Tells React where the Python API is |
| `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` | Netlify | Lets React sign me in |
| `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` | Render | Lets Python reach the database, using my login token |
| `FRONTEND_URL` | Render | Lets only my diary site call the API from a browser (CORS) |

### Python API

| Request | What it does |
|---|---|
| `GET /health` | Checks that the API is awake |
| `GET /entries?since=...` | Gets entries changed since the last sync |
| `POST /entries` | Saves new or changed entries, where the newest copy wins |

### Security rules

- Python passes my own login token to Supabase, so the database rule (Row Level Security) still protects my rows.
- The Supabase secret key is not needed, so it is never used or put in the code.
- Python receives only locked entries, so it cannot read my diary. Progress counts are worked out in React, after unlocking.

## Folder structure

```text
personal-diary/
├── frontend/            React app, goes to Netlify
│   ├── src/
│   │   ├── components/  Cover, Page, Task, Course, Skill, Goal
│   │   ├── lib/         storage, encryption, sync
│   │   └── App.jsx
│   └── package.json
├── backend/             Python API, goes to Render
│   ├── main.py
│   ├── auth.py
│   └── requirements.txt
├── database/
│   └── supabase-setup.sql
└── README.md
```

## Current status

**Version 1: working prototype in plain HTML, CSS and JavaScript**

- [x] Diary design, daily tasks, notes, courses, skills and goals
- [x] Search, backup and offline use
- [x] Database table and encrypted sync, tested locally

**Version 2: React and Python**

- [ ] Move the diary design into React components
- [ ] Build the Python FastAPI backend
- [ ] Set up the Supabase project and run the SQL file
- [ ] Put the backend on Render
- [ ] Put the frontend on Netlify
- [ ] Test on my phone and laptop

## What success looks like

- I open the diary every day because I enjoy it.
- I know what I am learning and how far I have come.
- I complete the courses and goals I write in it.
