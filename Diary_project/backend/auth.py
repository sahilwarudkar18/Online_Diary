"""Talking to Supabase, and checking who is asking."""

import httpx
from fastapi import Depends, HTTPException, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from settings import SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL

bearer = HTTPBearer(auto_error=False)


async def call_supabase(request: Request, method: str, path: str, token: str, **options) -> httpx.Response:
    """Send one request to Supabase as the signed-in user."""
    # apikey says which project. Authorization says which user, and Row Level Security uses it.
    headers = {
        "apikey": SUPABASE_PUBLISHABLE_KEY,
        "Authorization": f"Bearer {token}",
        **options.pop("headers", {}),
    }
    try:
        response = await request.app.state.http.request(method, SUPABASE_URL + path, headers=headers, **options)
    except httpx.HTTPError:
        raise HTTPException(503, "Could not reach Supabase. Is the project paused?")

    if response.status_code == 401:
        if "api key" in response.text.lower():
            raise HTTPException(500, "Supabase refused the publishable key. Check the API's settings.")
        raise HTTPException(401, "Please sign in again")
    return response


async def signed_in_token(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
) -> str:
    """Return the caller's login token, or stop the request if it is missing or not real."""
    if credentials is None:
        raise HTTPException(401, "Please sign in")
    response = await call_supabase(request, "GET", "/auth/v1/user", credentials.credentials)
    if response.status_code == 403:  # Supabase's answer for a broken or expired token
        raise HTTPException(401, "Please sign in again")
    if response.status_code != 200:
        raise HTTPException(502, "Supabase could not check the login")
    return credentials.credentials
