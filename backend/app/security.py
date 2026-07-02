import os
from datetime import datetime, timedelta, timezone

import bcrypt
import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlmodel import Session, select

from .db import get_session
from .models import User

SECRET = os.environ.get("NYAYA_JWT_SECRET", "dev-secret-change-in-prod")
ALGO = "HS256"
TOKEN_TTL_HOURS = 72

bearer = HTTPBearer(auto_error=False)


def hash_password(p: str) -> str:
    return bcrypt.hashpw(p.encode("utf-8")[:72], bcrypt.gensalt()).decode("utf-8")


def verify_password(p: str, h: str) -> bool:
    return bcrypt.checkpw(p.encode("utf-8")[:72], h.encode("utf-8"))


def make_token(user_id: int) -> str:
    payload = {
        "sub": str(user_id),
        "exp": datetime.now(timezone.utc) + timedelta(hours=TOKEN_TTL_HOURS),
    }
    return jwt.encode(payload, SECRET, algorithm=ALGO)


def current_user(
    creds: HTTPAuthorizationCredentials = Depends(bearer),
    session: Session = Depends(get_session),
) -> User:
    if creds is None:
        raise HTTPException(401, "Missing bearer token")
    try:
        payload = jwt.decode(creds.credentials, SECRET, algorithms=[ALGO])
    except jwt.PyJWTError:
        raise HTTPException(401, "Invalid or expired token")
    user = session.exec(select(User).where(User.id == int(payload["sub"]))).first()
    if not user:
        raise HTTPException(401, "User not found")
    return user


def optional_user(
    creds: HTTPAuthorizationCredentials = Depends(bearer),
    session: Session = Depends(get_session),
):
    if creds is None:
        return None
    try:
        payload = jwt.decode(creds.credentials, SECRET, algorithms=[ALGO])
        return session.exec(select(User).where(User.id == int(payload["sub"]))).first()
    except jwt.PyJWTError:
        return None
