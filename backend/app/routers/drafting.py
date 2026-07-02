import re

from fastapi import APIRouter

from ..schemas import RefineIn, RefineOut

router = APIRouter(prefix="/draft", tags=["draft"])

RECIPIENT_RE = re.compile(r"^[A-Za-z0-9 ,.&'-]{3,60}$")

# Placeholder statute references per domain — replace with per-domain RAG lookup.
DOMAINS = {
    "traffic": "Motor Vehicles Act, 1988",
    "efir": "Code of Criminal Procedure, 1973 / BNSS 2023",
    "insurance": "Insurance Ombudsman Rules, 2017",
    "consumer": "Consumer Protection Act, 2019",
    "tenancy": "Model Tenancy Act, 2021",
    "employment": "Payment of Wages Act, 1936",
    "dv": "Protection of Women from Domestic Violence Act, 2005",
    "family": "Hindu Marriage Act, 1955 / Special Marriage Act, 1954",
}


@router.post("/refine", response_model=RefineOut)
def refine(data: RefineIn):
    body = list(data.body)
    recipient = data.recipient
    text = data.instruction.strip()

    if not recipient and RECIPIENT_RE.match(text) and len(text.split()) <= 6:
        recipient = text
        reply = f"Addressed to {text}. What happened, and when?"
    else:
        body.append(f"That {text[0].lower()}{text[1:]}." if text else "Noted.")
        reply = "Added to the draft. Anything else before review?"

    return RefineOut(
        recipient=recipient,
        body=body,
        citations=[{"statute": DOMAINS.get(data.domain, ""), "sections": []}],
        assistant_reply=reply,
    )
