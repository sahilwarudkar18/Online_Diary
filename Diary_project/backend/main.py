"""The diary API. It only ever receives encrypted entries, so it cannot read the diary."""

import logging
from contextlib import asynccontextmanager
from typing import Annotated

import httpx
from fastapi import Depends, FastAPI, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator

from auth import call_supabase, signed_in_token
from settings import FRONTEND_URL

log = logging.getLogger("uvicorn.error")
PAGE_SIZE = 500
BIGGEST_NUMBER = 2**53 - 1  # the largest whole number JavaScript handles exactly


@asynccontextmanager
async def lifespan(app: FastAPI):
    # One shared connection to Supabase, opened at the start and closed at the end.
    async with httpx.AsyncClient(timeout=20) as client:
        app.state.http = client
        yield


app = FastAPI(title="My diary API", lifespan=lifespan)

# Browsers block calls between two different sites unless the API allows the caller (CORS).
app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_URL],
    allow_methods=["GET", "POST"],
    allow_headers=["Authorization", "Content-Type"],
)

Token = Annotated[str, Depends(signed_in_token)]


class Entry(BaseModel):
    id: str = Field(pattern=r"^[A-Za-z0-9_-]{1,64}$")
    data: str = Field(min_length=1, max_length=200_000)  # encrypted text
    m: int = Field(gt=0, le=BIGGEST_NUMBER)  # time of the last change


class SaveRequest(BaseModel):
    entries: list[Entry] = Field(min_length=1, max_length=100)

    @field_validator("entries")
    @classmethod
    def no_repeats(cls, entries: list[Entry]) -> list[Entry]:
        if len({entry.id for entry in entries}) != len(entries):
            raise ValueError("the same id appears twice")
        return entries


def check(response: httpx.Response) -> None:
    """Turn a database error into a clear message."""
    if response.is_success:
        return
    try:
        code = response.json().get("code")
    except (ValueError, AttributeError):
        code = None
    log.error("Supabase answered %s, code %s", response.status_code, code)
    if code in ("42P01", "PGRST205"):
        raise HTTPException(503, "The table is missing. Run database/supabase-setup.sql in Supabase.")
    raise HTTPException(502, "The database could not do that")


@app.get("/health")
def health():
    """Is the API awake?"""
    return {"status": "awake"}


@app.get("/entries")
async def get_entries(
    request: Request,
    token: Token,
    since: Annotated[int, Query(ge=0, le=BIGGEST_NUMBER)] = 0,
):
    """Entries saved after number `since`, oldest first. If `more` is true, ask again from the last `rev`."""
    response = await call_supabase(
        request, "GET", "/rest/v1/diary_entries", token,
        params={"select": "id,data,m,rev", "rev": f"gt.{since}", "order": "rev.asc", "limit": PAGE_SIZE},
    )
    check(response)
    entries = response.json()
    return {"entries": entries, "more": len(entries) == PAGE_SIZE}


@app.post("/entries")
async def save_entries(request: Request, token: Token, body: SaveRequest):
    """Add or replace entries. The database ignores any copy that is older than the one it has."""
    response = await call_supabase(
        request, "POST", "/rest/v1/diary_entries", token,
        params={"on_conflict": "user_id,id"},
        headers={"Prefer": "resolution=merge-duplicates,return=minimal"},
        json=[entry.model_dump() for entry in body.entries],
    )
    check(response)
    return {"received": len(body.entries)}
