"""Check the running API with your real login. Start the API first, then run: python try_login.py

Your password goes only to Supabase. It is not shown, saved or printed.
"""

import time
from getpass import getpass

import httpx
from dotenv import load_dotenv

load_dotenv()

from settings import SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL  # noqa: E402

API = "http://localhost:8000"

email = input("Diary email: ").strip()
password = getpass("Diary password (nothing appears while you type): ")

login = httpx.post(
    f"{SUPABASE_URL}/auth/v1/token?grant_type=password",
    headers={"apikey": SUPABASE_PUBLISHABLE_KEY},
    json={"email": email, "password": password},
    timeout=20,
)
if login.status_code != 200:
    raise SystemExit(f"Supabase refused the login: {login.json().get('msg', login.status_code)}")
print("1. Signed in")

headers = {"Authorization": f"Bearer {login.json()['access_token']}"}
entry = {"id": "api-test", "data": "hello from python", "m": int(time.time() * 1000)}

try:
    saved = httpx.post(f"{API}/entries", headers=headers, json={"entries": [entry]}, timeout=30)
    print("2. Saved:", saved.status_code, saved.json())
    read = httpx.get(f"{API}/entries", headers=headers, timeout=30)
except httpx.ConnectError:
    raise SystemExit("The API is not running. Start it in another window first.")

found = read.status_code == 200 and any(row["data"] == entry["data"] for row in read.json()["entries"])
print("3. Read it back:", "yes, everything works" if found else f"no, {read.status_code} {read.text}")
