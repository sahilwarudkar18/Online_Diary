"""The API's settings. They come from .env on the laptop, and from the dashboard on Render."""

import os


def read(name: str) -> str:
    value = os.environ.get(name, "").strip()
    if not value:
        raise SystemExit(f"Setting {name} is missing. Add it to backend/.env, or to Environment on Render.")
    return value


SUPABASE_URL = read("SUPABASE_URL").rstrip("/")
SUPABASE_PUBLISHABLE_KEY = read("SUPABASE_PUBLISHABLE_KEY")
FRONTEND_URL = read("FRONTEND_URL").rstrip("/")

if not SUPABASE_URL.startswith("https://") or not SUPABASE_URL.endswith(".supabase.co"):
    raise SystemExit("SUPABASE_URL should look like https://abcd1234.supabase.co")

# The secret key skips every security rule in the database, so we refuse to start with it.
if not SUPABASE_PUBLISHABLE_KEY.startswith("sb_publishable_"):
    raise SystemExit("SUPABASE_PUBLISHABLE_KEY must start with sb_publishable_")
