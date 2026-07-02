from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from ..db import get_session
from ..models import User
from ..schemas import LoginIn, ProfileIn, ProfileOut, SignupIn, TokenOut
from ..security import current_user, hash_password, make_token, verify_password

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/signup", response_model=TokenOut)
def signup(data: SignupIn, session: Session = Depends(get_session)):
    if session.exec(select(User).where(User.email == data.email)).first():
        raise HTTPException(409, "Email already registered")
    user = User(email=data.email, name=data.name, password_hash=hash_password(data.password))
    session.add(user)
    session.commit()
    session.refresh(user)
    return TokenOut(access_token=make_token(user.id))


@router.post("/login", response_model=TokenOut)
def login(data: LoginIn, session: Session = Depends(get_session)):
    user = session.exec(select(User).where(User.email == data.email)).first()
    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(401, "Invalid email or password")
    return TokenOut(access_token=make_token(user.id))


@router.get("/me", response_model=ProfileOut)
def me(user: User = Depends(current_user)):
    return user


@router.patch("/me", response_model=ProfileOut)
def update_me(
    data: ProfileIn,
    user: User = Depends(current_user),
    session: Session = Depends(get_session),
):
    for field in ("name", "address", "phone"):
        value = getattr(data, field)
        if value is not None:
            setattr(user, field, value)
    session.add(user)
    session.commit()
    session.refresh(user)
    return user
