import hmac
import os
from datetime import datetime, timedelta, timezone
from pathlib import Path

import jwt
from dotenv import load_dotenv
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

load_dotenv(Path(__file__).resolve().parents[1] / ".env")

_bearer = HTTPBearer(auto_error=False)
ALGORITHM = "HS256"


def _secret() -> str:
    secret = os.getenv("JWT_SECRET", "")
    if not secret:
        raise RuntimeError("JWT_SECRET must be set in backend/.env")
    return secret


def fail(status: int, message: str, code: str | None = None) -> None:
    detail: dict[str, str] = {"message": message}
    if code:
        detail["code"] = code
    raise HTTPException(status_code=status, detail=detail)


def create_token(*, sub: str, role: str, email: str = "", name: str = "") -> str:
    payload = {
        "sub": sub,
        "role": role,
        "email": email,
        "name": name,
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
    }
    return jwt.encode(payload, _secret(), algorithm=ALGORITHM)


def decode_token(token: str) -> dict:
    try:
        return jwt.decode(token, _secret(), algorithms=[ALGORITHM])
    except jwt.PyJWTError:
        fail(401, "Sign in required", "unauthorized")
        raise


def _payload(credentials: HTTPAuthorizationCredentials | None) -> dict:
    if credentials is None or not credentials.credentials:
        fail(401, "Sign in required", "unauthorized")
    return decode_token(credentials.credentials)


def require_customer(credentials: HTTPAuthorizationCredentials | None = Depends(_bearer)) -> dict:
    payload = _payload(credentials)
    if payload.get("role") != "customer":
        fail(401, "Sign in required", "unauthorized")
    return payload


def require_admin(credentials: HTTPAuthorizationCredentials | None = Depends(_bearer)) -> dict:
    payload = _payload(credentials)
    if payload.get("role") != "admin":
        fail(401, "Admin sign-in required", "unauthorized")
    return payload


def admin_email_matches(email: str) -> bool:
    expected = os.getenv("ADMIN_EMAIL", "admin@cleartwo.com").strip().lower()
    given = email.strip().lower()
    if not expected or not given:
        return False
    return hmac.compare_digest(given.encode(), expected.encode())


def admin_password_matches(password: str) -> bool:
    expected = os.getenv("ADMIN_PASSWORD", "")
    if not expected:
        return False
    return hmac.compare_digest(password.encode(), expected.encode())
