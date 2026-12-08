from fastapi import APIRouter, Depends

from app.schemas import LoginRequest, SignupRequest
from app.security import create_token, fail, require_customer
from app.users import approved_user, authenticate, create_customer, normalize_email, public_user

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/signup")
def signup(body: SignupRequest):
    email = normalize_email(body.email)
    user = create_customer(
        name=body.name,
        email=email,
        password=body.password,
        first_name=body.first_name,
        last_name=body.last_name,
        business_name=body.business_name,
        business_type=body.business_type,
        mobile=body.mobile,
        postcode=body.postcode,
        vat_number=body.vat_number,
    )
    return {
        "message": "Account created. An admin needs to approve it before you can sign in.",
        "user": public_user(user),
    }


@router.post("/login")
def login(body: LoginRequest):
    email = normalize_email(body.email)
    user = authenticate(email, body.password)
    status = (user.app_metadata or {}).get("status")
    if status != "approved":
        code = "rejected" if status == "rejected" else "pending"
        message = (
            "This account was not approved."
            if status == "rejected"
            else "Your account is waiting for admin approval."
        )
        fail(403, message, code)
    profile = public_user(user)
    token = create_token(sub=profile["id"], role="customer", email=profile["email"], name=profile["name"])
    return {"token": token, "user": profile}


@router.get("/me")
def me(payload: dict = Depends(require_customer)):
    user = approved_user(payload["sub"])
    return public_user(user)
