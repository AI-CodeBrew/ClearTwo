import re

from supabase_auth.errors import AuthApiError

from app.security import fail
from app.supabase_client import get_supabase

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def normalize_email(email: str) -> str:
    cleaned = email.strip().lower()
    if not EMAIL_RE.fullmatch(cleaned):
        fail(422, "Enter a valid email", "invalid_email")
    return cleaned


def public_user(user) -> dict:
    metadata = user.user_metadata or {}
    status = (user.app_metadata or {}).get("status") or "pending"
    created = user.created_at
    if hasattr(created, "isoformat"):
        created = created.isoformat()
    return {
        "id": str(user.id),
        "email": user.email or "",
        "name": metadata.get("name") or "",
        "first_name": metadata.get("first_name") or "",
        "last_name": metadata.get("last_name") or "",
        "business_name": metadata.get("business_name") or "",
        "business_type": metadata.get("business_type") or "",
        "mobile": metadata.get("mobile") or "",
        "postcode": metadata.get("postcode") or "",
        "vat_number": metadata.get("vat_number") or "",
        "status": status,
        "created_at": created,
    }


def fetch_user(user_id: str):
    try:
        return get_supabase().auth.admin.get_user_by_id(user_id).user
    except AuthApiError:
        fail(404, "User not found", "not_found")


def approved_user(user_id: str):
    user = fetch_user(user_id)
    status = (user.app_metadata or {}).get("status")
    if status != "approved":
        code = "rejected" if status == "rejected" else "pending"
        message = (
            "This account was not approved."
            if status == "rejected"
            else "Your account is waiting for admin approval."
        )
        fail(403, message, code)
    return user


def create_customer(
    *,
    name: str,
    email: str,
    password: str,
    first_name: str = "",
    last_name: str = "",
    business_name: str = "",
    business_type: str = "",
    mobile: str = "",
    postcode: str = "",
    vat_number: str = "",
):
    try:
        created = get_supabase().auth.admin.create_user(
            {
                "email": email,
                "password": password,
                "email_confirm": True,
                "user_metadata": {
                    "name": name.strip(),
                    "first_name": first_name.strip(),
                    "last_name": last_name.strip(),
                    "business_name": business_name.strip(),
                    "business_type": business_type.strip(),
                    "mobile": mobile.strip(),
                    "postcode": postcode.strip(),
                    "vat_number": vat_number.strip(),
                },
                "app_metadata": {"status": "pending"},
            }
        )
    except AuthApiError as exc:
        message = getattr(exc, "message", str(exc))
        if "already" in message.lower() or "registered" in message.lower():
            fail(409, "An account with this email already exists", "exists")
        fail(400, message or "Could not create the account", "signup")
    return created.user


def authenticate(email: str, password: str):
    try:
        result = get_supabase().auth.sign_in_with_password({"email": email, "password": password})
    except AuthApiError:
        fail(401, "Incorrect email or password", "invalid")
    if result.user is None:
        fail(401, "Incorrect email or password", "invalid")
    return fetch_user(str(result.user.id))


def list_customers() -> list[dict]:
    users = get_supabase().auth.admin.list_users(page=1, per_page=200)
    return [public_user(user) for user in users]


def set_status(user_id: str, status: str) -> dict:
    user = fetch_user(user_id)
    app_metadata = dict(user.app_metadata or {})
    app_metadata["status"] = status
    updated = get_supabase().auth.admin.update_user_by_id(user_id, {"app_metadata": app_metadata})
    return public_user(updated.user)
