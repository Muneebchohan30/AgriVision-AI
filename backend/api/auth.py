import os
from dotenv import load_dotenv
load_dotenv()
from datetime import timedelta

from fastapi import APIRouter, HTTPException, Request, Response
from itsdangerous import URLSafeTimedSerializer, BadSignature, SignatureExpired

from backend.database.db import get_connection
from backend.schemas.auth import SignupRequest, LoginRequest
from backend.utils.security import hash_password, verify_password

router = APIRouter(prefix="/auth", tags=["Authentication"])

SECRET_KEY = os.getenv("AGRIVISION_SECRET_KEY")
if not SECRET_KEY:
    raise RuntimeError("AGRIVISION_SECRET_KEY is not configured.")

serializer = URLSafeTimedSerializer(SECRET_KEY)
COOKIE_NAME = "agrivision_session"
SESSION_MAX_AGE = 60 * 60 * 24 * 7


def get_current_user(request: Request):
    token = request.cookies.get(COOKIE_NAME)
    if not token:
        raise HTTPException(status_code=401, detail="Please login first.")

    try:
        payload = serializer.loads(token, max_age=SESSION_MAX_AGE)
    except (BadSignature, SignatureExpired):
        raise HTTPException(status_code=401, detail="Session expired. Please login again.")

    with get_connection() as connection:
        user = connection.execute(
            "SELECT id, name, email, created_at FROM users WHERE id = ?",
            (payload.get("user_id"),)
        ).fetchone()

    if not user:
        raise HTTPException(status_code=401, detail="User account not found.")

    return dict(user)


@router.post("/signup")
def signup(data: SignupRequest, response: Response, request: Request):
    name = data.name.strip()
    email = str(data.email).strip().lower()

    if len(name) < 2:
        raise HTTPException(status_code=400, detail="Please enter a valid name.")

    with get_connection() as connection:
        existing = connection.execute(
            "SELECT id FROM users WHERE email = ?", (email,)
        ).fetchone()

        if existing:
            raise HTTPException(status_code=409, detail="This email is already registered.")

        cursor = connection.execute(
            "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
            (name, email, hash_password(data.password))
        )
        user_id = cursor.lastrowid

    token = serializer.dumps({"user_id": user_id})
    response.set_cookie(
        key=COOKIE_NAME,
        value=token,
        max_age=SESSION_MAX_AGE,
        httponly=True,
        secure=request.url.scheme == "https",
        samesite="lax",
        path="/"
    )

    return {"message": "Account created successfully.", "user": {
        "id": user_id, "name": name, "email": email
    }}


@router.post("/login")
def login(data: LoginRequest, response: Response, request: Request):
    email = str(data.email).strip().lower()

    with get_connection() as connection:
        user = connection.execute(
            "SELECT id, name, email, password_hash FROM users WHERE email = ?",
            (email,)
        ).fetchone()

    if not user or not verify_password(data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    token = serializer.dumps({"user_id": user["id"]})
    response.set_cookie(
        key=COOKIE_NAME,
        value=token,
        max_age=SESSION_MAX_AGE,
        httponly=True,
        secure=request.url.scheme == "https",
        samesite="lax",
        path="/"
    )

    return {"message": "Login successful.", "user": {
        "id": user["id"], "name": user["name"], "email": user["email"]
    }}


@router.get("/me")
def me(request: Request):
    return {"user": get_current_user(request)}


@router.post("/logout")
def logout(response: Response):
    response.delete_cookie(
        key=COOKIE_NAME,
        httponly=True,
        secure=False,
        samesite="lax",
        path="/"
    )
    return {"message": "Logged out successfully."}

