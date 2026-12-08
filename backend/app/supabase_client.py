import os
from pathlib import Path

import httpx
from dotenv import load_dotenv
from supabase import Client, create_client

load_dotenv(Path(__file__).resolve().parents[1] / ".env")


class SupabaseConfigError(RuntimeError):
    pass


def _credentials() -> tuple[str, str]:
    url = os.getenv("SUPABASE_URL", "").rstrip("/")
    key = os.getenv("SUPABASE_SECRET_KEY", "")
    if not url or not key:
        raise SupabaseConfigError("SUPABASE_URL and SUPABASE_SECRET_KEY must be set in backend/.env")
    return url, key


def get_supabase() -> Client:
    url, key = _credentials()
    return create_client(url, key)


def check_connection() -> None:
    url, key = _credentials()
    response = httpx.get(
        f"{url}/rest/v1/",
        headers={
            "apikey": key,
            "Authorization": f"Bearer {key}",
            "Accept": "application/openapi+json",
        },
        timeout=10,
    )
    if response.status_code != 200:
        raise RuntimeError(f"Supabase rejected the connection ({response.status_code})")
