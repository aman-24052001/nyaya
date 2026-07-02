from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel, EmailStr, ConfigDict


# ---- auth ----

class SignupIn(BaseModel):
    email: EmailStr
    name: str
    password: str


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"


class ProfileOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    email: EmailStr
    name: str
    address: str
    phone: str


class ProfileIn(BaseModel):
    name: Optional[str] = None
    address: Optional[str] = None
    phone: Optional[str] = None


# ---- matters ----

class MatterOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    ref: str
    domain: str
    title: str
    status: str
    recipient: Optional[str]
    body: List[str]
    citations: List[dict]
    emergency: bool
    created_at: datetime
    updated_at: datetime


class MatterCreate(BaseModel):
    domain: str
    title: str = ""
    session_id: Optional[str] = None


class MatterStatusIn(BaseModel):
    status: str  # draft | review | sent


class MatterUpdate(BaseModel):
    title: Optional[str] = None
    recipient: Optional[str] = None
    body: Optional[List[str]] = None


# ---- intake ----

class ClassifyIn(BaseModel):
    text: str


class ClassifyOut(BaseModel):
    domain: str
    confidence: float
    emergency: bool
    helplines: List[dict] = []


# ---- drafting ----

class RefineIn(BaseModel):
    domain: str
    instruction: str
    body: List[str] = []
    recipient: Optional[str] = None


class RefineOut(BaseModel):
    recipient: Optional[str]
    body: List[str]
    citations: List[dict]
    assistant_reply: str
