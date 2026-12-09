import base64
import hashlib
import hmac
import os
import re
import time
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any, Dict, List, Literal, Optional

from bson import ObjectId
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, Header, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field, field_validator

from db import USING_MONGODB, db, now_iso, seed_database, serialize_doc

load_dotenv(Path(__file__).parent / ".env")

ADMIN_USERNAME = os.getenv("ADMIN_USERNAME")
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD")
ADMIN_SECRET = os.getenv("ADMIN_SECRET")
FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend"

PHONE_RE = re.compile(r"^[+\d\s()-]{10,18}$")
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


@asynccontextmanager
async def lifespan(_app: FastAPI):
    seed_database()
    yield


app = FastAPI(title="VK Enterprises API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _id_filter(raw_id: str) -> Dict[str, Any]:
    if USING_MONGODB and ObjectId.is_valid(raw_id):
        return {"_id": ObjectId(raw_id)}
    return {"_id": raw_id}


def _ensure_admin_configured() -> None:
    if not (ADMIN_USERNAME and ADMIN_PASSWORD and ADMIN_SECRET):
        raise HTTPException(
            status_code=503,
            detail="Admin authentication is disabled: required credentials are not configured",
        )


def _sign_token(username: str) -> str:
    _ensure_admin_configured()
    exp = int(time.time()) + 86400
    payload = f"{username}:{exp}".encode("utf-8")
    sig = hmac.new(ADMIN_SECRET.encode("utf-8"), payload, hashlib.sha256).hexdigest()
    raw = f"{username}:{exp}:{sig}".encode("utf-8")
    return base64.urlsafe_b64encode(raw).decode("ascii")


def _verify_token(token: str) -> str:
    _ensure_admin_configured()
    try:
        decoded = base64.urlsafe_b64decode(token.encode("ascii")).decode("utf-8")
        username, exp_str, sig = decoded.split(":", 2)
        if int(exp_str) < int(time.time()):
            raise ValueError("expired")
        expected = hmac.new(
            ADMIN_SECRET.encode("utf-8"),
            f"{username}:{exp_str}".encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()
        if not hmac.compare_digest(sig, expected):
            raise ValueError("invalid")
        return username
    except Exception as exc:
        raise HTTPException(status_code=401, detail="Invalid or expired admin session") from exc


def require_admin(authorization: Optional[str] = Header(default=None)) -> str:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Admin authentication required")
    return _verify_token(authorization.split(" ", 1)[1].strip())


class SellRequestIn(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    phone: str = Field(..., min_length=10, max_length=20)
    vehicle_type: Literal["Bike", "Car", "Scooter", "Commercial"]
    brand_model: str = Field(..., min_length=2, max_length=120)
    year: int = Field(..., ge=1985, le=2027)
    km: int = Field(..., ge=0, le=999999)
    expected_price: int = Field(..., gt=0, le=50000000)
    photo: Optional[str] = Field(default="", max_length=2000000)

    @field_validator("phone")
    @classmethod
    def check_phone(cls, v: str) -> str:
        cleaned = v.strip()
        digits = re.sub(r"\D", "", cleaned)
        if not PHONE_RE.match(cleaned) or len(digits) < 10:
            raise ValueError("Enter a valid 10-digit mobile number")
        return cleaned


class ContactIn(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    phone: str = Field(..., min_length=10, max_length=20)
    email: str = Field(..., min_length=5, max_length=120)
    message: str = Field(..., min_length=5, max_length=2000)

    @field_validator("phone")
    @classmethod
    def check_phone(cls, v: str) -> str:
        cleaned = v.strip()
        digits = re.sub(r"\D", "", cleaned)
        if not PHONE_RE.match(cleaned) or len(digits) < 10:
            raise ValueError("Enter a valid 10-digit mobile number")
        return cleaned

    @field_validator("email")
    @classmethod
    def check_email(cls, v: str) -> str:
        cleaned = v.strip()
        if not EMAIL_RE.match(cleaned):
            raise ValueError("Enter a valid email address")
        return cleaned


class AdminLoginIn(BaseModel):
    username: str = Field(..., min_length=1)
    password: str = Field(..., min_length=1)


class VehicleIn(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    type: Literal["Bike", "Car", "Scooter", "Commercial"]
    brand: str = Field(..., min_length=2, max_length=80)
    year: int = Field(..., ge=1985, le=2027)
    price: int = Field(..., gt=0, le=50000000)
    km: int = Field(..., ge=0, le=999999)
    fuel: str = Field(..., min_length=2, max_length=40)
    owner: str = Field(default="1st Owner", min_length=2, max_length=40)
    location: str = Field(default="Tamil Nadu", min_length=2, max_length=80)
    verified: bool = True
    status: Literal["available", "sold"] = "available"
    image: str = Field(default="", max_length=2000000)


class SoldStatusIn(BaseModel):
    status: Literal["available", "sold"] = "sold"


@app.get("/api/vehicles")
def list_vehicles(
    type: Optional[str] = Query(default=None),
    brand: Optional[str] = Query(default=None),
    max_price: Optional[int] = Query(default=None, ge=0),
    search: Optional[str] = Query(default=None),
    sort: Optional[str] = Query(default="newest"),
):
    query: Dict[str, Any] = {}
    if type and type.lower() != "all":
        query["type"] = {"$regex": f"^{re.escape(type)}$", "$options": "i"} if USING_MONGODB else type
    if brand and brand.lower() != "all":
        query["brand"] = {"$regex": re.escape(brand), "$options": "i"} if USING_MONGODB else {"$regex": brand}
    if max_price is not None and max_price > 0:
        query["price"] = {"$lte": max_price}
    if search and search.strip():
        q = search.strip()
        if USING_MONGODB:
            regex = {"$regex": re.escape(q), "$options": "i"}
        else:
            regex = {"$regex": q}
        query["$or"] = [
            {"name": regex},
            {"brand": regex},
            {"location": regex},
            {"type": regex},
            {"fuel": regex},
        ]

    docs = [serialize_doc(d) for d in db["vehicles"].find(query)]
    if sort == "price_asc":
        docs.sort(key=lambda x: x.get("price", 0))
    elif sort == "km_asc":
        docs.sort(key=lambda x: x.get("km", 0))
    else:
        docs.sort(key=lambda x: (x.get("year", 0), x.get("created_at", "")), reverse=True)
    return {"vehicles": docs}


@app.get("/api/testimonials")
def list_testimonials():
    docs = [serialize_doc(d) for d in db["testimonials"].find({})]
    return {"testimonials": docs}


@app.get("/api/faqs")
def list_faqs():
    docs = [serialize_doc(d) for d in db["faqs"].find({})]
    return {"faqs": docs}


@app.post("/api/sell-requests", status_code=201)
def create_sell_request(payload: SellRequestIn):
    doc = payload.model_dump()
    doc["name"] = doc["name"].strip()
    doc["brand_model"] = doc["brand_model"].strip()
    doc["created_at"] = now_iso()
    res = db["sell_requests"].insert_one(doc)
    inserted_id = str(getattr(res, "inserted_id", None) or doc.get("_id", ""))
    return {"ok": True, "id": inserted_id}


@app.post("/api/contact", status_code=201)
def create_contact(payload: ContactIn):
    doc = payload.model_dump()
    doc["name"] = doc["name"].strip()
    doc["message"] = doc["message"].strip()
    doc["created_at"] = now_iso()
    res = db["contacts"].insert_one(doc)
    inserted_id = str(getattr(res, "inserted_id", None) or doc.get("_id", ""))
    return {"ok": True, "id": inserted_id}


@app.post("/api/admin/login")
def admin_login(payload: AdminLoginIn):
    _ensure_admin_configured()
    user_ok = hmac.compare_digest(payload.username.strip(), ADMIN_USERNAME)
    pass_ok = hmac.compare_digest(payload.password, ADMIN_PASSWORD)
    if not (user_ok and pass_ok):
        raise HTTPException(status_code=401, detail="Invalid username or password")
    return {"token": _sign_token(ADMIN_USERNAME), "username": ADMIN_USERNAME}


@app.post("/api/admin/vehicles", status_code=201)
def admin_add_vehicle(payload: VehicleIn, _admin: str = Depends(require_admin)):
    doc = payload.model_dump()
    doc["created_at"] = now_iso()
    res = db["vehicles"].insert_one(doc)
    inserted_id = str(getattr(res, "inserted_id", None) or doc.get("_id", ""))
    doc["id"] = inserted_id
    doc.pop("_id", None)
    return {"ok": True, "vehicle": doc}


@app.put("/api/admin/vehicles/{vehicle_id}")
def admin_update_vehicle(vehicle_id: str, payload: VehicleIn, _admin: str = Depends(require_admin)):
    updated = db["vehicles"].update_one(_id_filter(vehicle_id), {"$set": payload.model_dump()})
    matched = getattr(updated, "matched_count", updated)
    if not matched:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    doc = db["vehicles"].find_one(_id_filter(vehicle_id))
    return {"ok": True, "vehicle": serialize_doc(doc) if doc else None}


@app.patch("/api/admin/vehicles/{vehicle_id}/sold")
def admin_mark_sold(
    vehicle_id: str,
    payload: Optional[SoldStatusIn] = None,
    _admin: str = Depends(require_admin),
):
    new_status = payload.status if payload else "sold"
    updated = db["vehicles"].update_one(_id_filter(vehicle_id), {"$set": {"status": new_status}})
    matched = getattr(updated, "matched_count", updated)
    if not matched:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    return {"ok": True, "status": new_status}


@app.delete("/api/admin/vehicles/{vehicle_id}")
def admin_delete_vehicle(vehicle_id: str, _admin: str = Depends(require_admin)):
    deleted = db["vehicles"].delete_one(_id_filter(vehicle_id))
    count = getattr(deleted, "deleted_count", deleted)
    if not count:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    return {"ok": True}


@app.get("/api/admin/sell-requests")
def admin_list_sell_requests(_admin: str = Depends(require_admin)):
    docs = [serialize_doc(d) for d in db["sell_requests"].find({})]
    docs.sort(key=lambda x: x.get("created_at", ""), reverse=True)
    return {"sell_requests": docs}


@app.get("/api/admin/contacts")
def admin_list_contacts(_admin: str = Depends(require_admin)):
    docs = [serialize_doc(d) for d in db["contacts"].find({})]
    docs.sort(key=lambda x: x.get("created_at", ""), reverse=True)
    return {"contacts": docs}


@app.get("/app.jsx")
def serve_app_jsx():
    return FileResponse(FRONTEND_DIR / "app.jsx", media_type="text/babel")


@app.get("/")
@app.get("/vehicles")
@app.get("/buy")
@app.get("/sell")
@app.get("/about")
@app.get("/services")
@app.get("/faq")
@app.get("/contact")
@app.get("/admin")
def serve_index():
    return FileResponse(FRONTEND_DIR / "index.html", media_type="text/html")


@app.get("/{full_path:path}")
def spa_fallback(full_path: str):
    if full_path.startswith("api/"):
        raise HTTPException(status_code=404, detail="API endpoint not found")
    return FileResponse(FRONTEND_DIR / "index.html", media_type="text/html")
