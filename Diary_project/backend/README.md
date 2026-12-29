# Backend

The Python API between the React app and Supabase.

Run it from this folder in PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
uvicorn main:app --reload --env-file .env
```

Then open http://localhost:8000/docs

Run the tests (they need no internet and no account):

```powershell
pip install -r requirements-dev.txt
pytest
```

`python try_login.py` signs in with your real account and checks the running API.
