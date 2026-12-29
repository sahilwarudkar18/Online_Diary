"""Tests with a pretend Supabase, so they need no internet and no account. Run: pytest"""

import json
import os

import httpx
import pytest
from fastapi.testclient import TestClient

# Pretend settings. They must be set before the app is loaded.
os.environ["SUPABASE_URL"] = "https://test.supabase.co"
os.environ["SUPABASE_PUBLISHABLE_KEY"] = "sb_publishable_test"
os.environ["FRONTEND_URL"] = "http://localhost:5001"

from main import app  # noqa: E402

GOOD = {"Authorization": "Bearer good-token"}
ENTRY = {"id": "abc", "data": "locked-text", "m": 5}


@pytest.fixture
def api():
    with TestClient(app) as client:
        client.sent = []
        client.table = lambda request: httpx.Response(200, json=[])

        def pretend_supabase(request):
            client.sent.append(request)
            if request.url.path == "/auth/v1/user":
                good = request.headers["Authorization"] == GOOD["Authorization"]
                return httpx.Response(200 if good else 403, json={})
            return client.table(request)

        app.state.http = httpx.AsyncClient(transport=httpx.MockTransport(pretend_supabase))
        yield client


def test_health_needs_no_login(api):
    assert api.get("/health").json() == {"status": "awake"}


@pytest.mark.parametrize("headers", [{}, {"Authorization": "Bearer fake"}])
def test_no_entries_without_a_real_login(api, headers):
    assert api.get("/entries", headers=headers).status_code == 401
    assert api.post("/entries", headers=headers, json={"entries": [ENTRY]}).status_code == 401
    assert all(request.url.path == "/auth/v1/user" for request in api.sent)  # the table was never touched


def test_read_uses_my_own_token(api):
    row = {**ENTRY, "rev": 8}
    api.table = lambda request: httpx.Response(200, json=[row])
    assert api.get("/entries?since=7", headers=GOOD).json() == {"entries": [row], "more": False}
    assert api.sent[-1].url.params["rev"] == "gt.7"
    assert api.sent[-1].headers["Authorization"] == GOOD["Authorization"]


def test_save(api):
    api.table = lambda request: httpx.Response(201)
    assert api.post("/entries", headers=GOOD, json={"entries": [ENTRY]}).json() == {"received": 1}
    assert json.loads(api.sent[-1].content) == [ENTRY]


@pytest.mark.parametrize("entries", [[], [{**ENTRY, "id": "bad id!"}], [{**ENTRY, "m": 0}], [ENTRY, ENTRY]])
def test_bad_data_is_refused(api, entries):
    assert api.post("/entries", headers=GOOD, json={"entries": entries}).status_code == 422


def test_missing_table_gives_a_helpful_message(api):
    api.table = lambda request: httpx.Response(404, json={"code": "PGRST205"})
    response = api.get("/entries", headers=GOOD)
    assert response.status_code == 503
    assert "supabase-setup.sql" in response.json()["detail"]


def test_supabase_unreachable(api):
    def no_connection(request):
        raise httpx.ConnectError("offline")

    api.table = no_connection
    assert api.get("/entries", headers=GOOD).status_code == 503


def test_only_my_site_is_allowed(api):
    ask = {"Access-Control-Request-Method": "POST"}
    mine = api.options("/entries", headers={**ask, "Origin": "http://localhost:5001"})
    other = api.options("/entries", headers={**ask, "Origin": "https://evil.example"})
    assert mine.headers["access-control-allow-origin"] == "http://localhost:5001"
    assert "access-control-allow-origin" not in other.headers
