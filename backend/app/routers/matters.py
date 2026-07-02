import random
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlmodel import Session, select

from ..db import get_session
from ..models import Matter, User, utcnow
from ..schemas import MatterCreate, MatterOut, MatterStatusIn, MatterUpdate
from ..security import optional_user

router = APIRouter(prefix="/matters", tags=["matters"])

VALID_TRANSITIONS = {
    "draft": {"review"},
    "review": {"draft", "sent"},
    "sent": set(),
}


def _new_ref(session: Session) -> str:
    while True:
        candidate = f"NYA-2026-{random.randint(1000, 9999)}"
        if not session.exec(select(Matter).where(Matter.ref == candidate)).first():
            return candidate


@router.get("", response_model=List[MatterOut])
def list_matters(
    session_id: Optional[str] = Query(default=None),
    user: Optional[User] = Depends(optional_user),
    session: Session = Depends(get_session),
):
    if user:
        stmt = select(Matter).where(Matter.owner_id == user.id)
    elif session_id:
        stmt = select(Matter).where(Matter.session_id == session_id, Matter.owner_id.is_(None))
    else:
        return []
    return session.exec(stmt.order_by(Matter.updated_at.desc())).all()


@router.post("", response_model=MatterOut)
def create_matter(
    data: MatterCreate,
    user: Optional[User] = Depends(optional_user),
    session: Session = Depends(get_session),
):
    if not user and not data.session_id:
        raise HTTPException(400, "session_id required for anonymous matters")
    matter = Matter(
        ref=_new_ref(session),
        domain=data.domain,
        title=data.title,
        owner_id=user.id if user else None,
        session_id=None if user else data.session_id,
    )
    session.add(matter)
    session.commit()
    session.refresh(matter)
    return matter


def _get_owned_matter(matter_id: int, user, session_id, session: Session) -> Matter:
    matter = session.get(Matter, matter_id)
    if not matter:
        raise HTTPException(404, "Matter not found")
    if user and matter.owner_id == user.id:
        return matter
    if not user and matter.owner_id is None and matter.session_id == session_id:
        return matter
    raise HTTPException(403, "Not authorized for this matter")


@router.get("/{matter_id}", response_model=MatterOut)
def get_matter(
    matter_id: int,
    session_id: Optional[str] = Query(default=None),
    user: Optional[User] = Depends(optional_user),
    session: Session = Depends(get_session),
):
    return _get_owned_matter(matter_id, user, session_id, session)


@router.patch("/{matter_id}", response_model=MatterOut)
def update_matter(
    matter_id: int,
    data: MatterUpdate,
    session_id: Optional[str] = Query(default=None),
    user: Optional[User] = Depends(optional_user),
    session: Session = Depends(get_session),
):
    matter = _get_owned_matter(matter_id, user, session_id, session)
    if matter.status == "sent":
        raise HTTPException(400, "Cannot edit a matter that has already been sent")
    for field in ("title", "recipient", "body"):
        value = getattr(data, field)
        if value is not None:
            setattr(matter, field, value)
    matter.updated_at = utcnow()
    session.add(matter)
    session.commit()
    session.refresh(matter)
    return matter


@router.patch("/{matter_id}/status", response_model=MatterOut)
def update_status(
    matter_id: int,
    data: MatterStatusIn,
    session_id: Optional[str] = Query(default=None),
    user: Optional[User] = Depends(optional_user),
    session: Session = Depends(get_session),
):
    matter = _get_owned_matter(matter_id, user, session_id, session)
    if data.status not in VALID_TRANSITIONS.get(matter.status, set()):
        raise HTTPException(400, f"Cannot move matter from {matter.status} to {data.status}")
    matter.status = data.status
    session.add(matter)
    session.commit()
    session.refresh(matter)
    return matter


@router.post("/{matter_id}/claim", response_model=MatterOut)
def claim_matter(
    matter_id: int,
    session_id: str = Query(...),
    user: User = Depends(optional_user),
    session: Session = Depends(get_session),
):
    """Attach an anonymous session-scoped matter to the now-authenticated user."""
    if not user:
        raise HTTPException(401, "Login required to claim a matter")
    matter = session.get(Matter, matter_id)
    if not matter or matter.owner_id is not None or matter.session_id != session_id:
        raise HTTPException(404, "Matter not found")
    matter.owner_id = user.id
    matter.session_id = None
    session.add(matter)
    session.commit()
    session.refresh(matter)
    return matter
