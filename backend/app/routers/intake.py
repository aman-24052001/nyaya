from fastapi import APIRouter

from ..schemas import ClassifyIn, ClassifyOut

router = APIRouter(prefix="/intake", tags=["intake"])

# Keyword stub — replace with LLM classification later.
# Order matters: more specific domains are checked before generic ones
# (e.g. "claim" alone should not misroute a consumer refund to insurance).
DOMAIN_KEYWORDS = [
    ("dv", ["domestic violence", "abuse", "beaten", "assault by husband", "assault by wife", "unsafe at home"]),
    ("efir", ["fir", "police complaint", "theft", "robbery", "stolen", "assault", "cybercrime"]),
    ("traffic", ["challan", "traffic fine", "e-challan", "rto"]),
    ("tenancy", ["landlord", "tenant", "rent", "eviction", "security deposit"]),
    ("employment", ["salary not paid", "wage", "termination", "unpaid salary", "employer", "gratuity"]),
    ("insurance", ["insurance claim", "policy claim", "ombudsman", "claim rejected", "insurer"]),
    ("family", ["divorce", "custody", "maintenance", "alimony", "family court"]),
    ("consumer", ["refund", "defective product", "consumer complaint", "warranty", "faulty item"]),
]

DV_HELPLINES = [
    {"name": "National Emergency Number", "number": "112"},
    {"name": "Women Helpline (DV)", "number": "181"},
]


@router.post("/classify", response_model=ClassifyOut)
def classify(data: ClassifyIn):
    text = data.text.lower()

    for domain, keywords in DOMAIN_KEYWORDS:
        if any(kw in text for kw in keywords):
            emergency = domain == "dv"
            return ClassifyOut(
                domain=domain,
                confidence=0.6,
                emergency=emergency,
                helplines=DV_HELPLINES if emergency else [],
            )

    return ClassifyOut(domain="consumer", confidence=0.2, emergency=False, helplines=[])
