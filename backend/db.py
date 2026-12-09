import json
import os
import threading
import uuid
from datetime import datetime, timezone
from pathlib import Path
from types import SimpleNamespace
from typing import Any, Dict, List, Optional

from dotenv import load_dotenv
from pymongo import MongoClient

load_dotenv(Path(__file__).parent / ".env")

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
MONGO_DB = os.getenv("MONGO_DB", "vk_enterprises")
_DEFAULT_DATA_FILE = (
    Path("/tmp/vk_enterprises_db.json")
    if os.getenv("VERCEL")
    else Path(__file__).parent / "data" / "db.json"
)
DATA_FILE = Path(os.getenv("LOCAL_DB_PATH", str(_DEFAULT_DATA_FILE)))
_LOCK = threading.Lock()


class LocalCursor:
    def __init__(self, docs: List[Dict[str, Any]]):
        self._docs = docs

    def sort(self, key: str, direction: int = 1) -> "LocalCursor":
        reverse = direction == -1
        self._docs.sort(key=lambda d: d.get(key) or 0, reverse=reverse)
        return self

    def __iter__(self):
        return iter(self._docs)


class LocalCollection:
    """Thread-safe JSON-backed fallback matching the PyMongo subset used by this app."""

    def __init__(self, name: str, store: "LocalStore"):
        self.name = name
        self.store = store

    def count_documents(self, query: Dict[str, Any]) -> int:
        return len(list(self.find(query)))

    def find(self, query: Optional[Dict[str, Any]] = None) -> LocalCursor:
        data = self.store.read()
        items = data.get(self.name, [])
        matched = [dict(doc) for doc in items if _matches(doc, query or {})]
        return LocalCursor(matched)

    def find_one(self, query: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        for doc in self.find(query):
            return doc
        return None

    def insert_one(self, doc: Dict[str, Any]) -> SimpleNamespace:
        with _LOCK:
            data = self.store.read()
            items = data.setdefault(self.name, [])
            record = dict(doc)
            record.setdefault("_id", str(uuid.uuid4()))
            items.append(record)
            self.store.write(data)
            return SimpleNamespace(inserted_id=record["_id"])

    def insert_many(self, docs: List[Dict[str, Any]]) -> None:
        with _LOCK:
            data = self.store.read()
            items = data.setdefault(self.name, [])
            for doc in docs:
                record = dict(doc)
                record.setdefault("_id", str(uuid.uuid4()))
                items.append(record)
            self.store.write(data)

    def update_one(self, query: Dict[str, Any], update: Dict[str, Any]) -> SimpleNamespace:
        with _LOCK:
            data = self.store.read()
            items = data.get(self.name, [])
            for idx, doc in enumerate(items):
                if _matches(doc, query):
                    if "$set" in update:
                        items[idx] = {**doc, **update["$set"]}
                    self.store.write(data)
                    return SimpleNamespace(matched_count=1)
            return SimpleNamespace(matched_count=0)

    def delete_one(self, query: Dict[str, Any]) -> SimpleNamespace:
        with _LOCK:
            data = self.store.read()
            items = data.get(self.name, [])
            for idx, doc in enumerate(items):
                if _matches(doc, query):
                    items.pop(idx)
                    self.store.write(data)
                    return SimpleNamespace(deleted_count=1)
            return SimpleNamespace(deleted_count=0)


class LocalStore:
    def __init__(self, path: Path):
        self.path = path
        self.path.parent.mkdir(parents=True, exist_ok=True)
        if not self.path.exists():
            self.write({})

    def read(self) -> Dict[str, List[Dict[str, Any]]]:
        if not self.path.exists():
            return {}
        return json.loads(self.path.read_text(encoding="utf-8"))

    def write(self, data: Dict[str, List[Dict[str, Any]]]) -> None:
        self.path.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")


class LocalDatabase:
    def __init__(self, path: Path):
        self.store = LocalStore(path)

    def __getitem__(self, name: str) -> LocalCollection:
        return LocalCollection(name, self.store)


def _matches(doc: Dict[str, Any], query: Dict[str, Any]) -> bool:
    for key, val in query.items():
        if key == "$or":
            if not any(_matches(doc, sub) for sub in val):
                return False
            continue
        doc_val = doc.get(key)
        if isinstance(val, dict):
            if "$lte" in val and not (doc_val is not None and doc_val <= val["$lte"]):
                return False
            if "$regex" in val:
                pattern = val["$regex"].lower()
                if pattern not in str(doc_val or "").lower():
                    return False
        elif str(doc_val) != str(val):
            return False
    return True


def _connect_db():
    try:
        client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=1500)
        client.admin.command("ping")
        return client[MONGO_DB], True
    except Exception:
        return LocalDatabase(DATA_FILE), False


db, USING_MONGODB = _connect_db()


def serialize_doc(doc: Dict[str, Any]) -> Dict[str, Any]:
    out = dict(doc)
    if "_id" in out:
        out["id"] = str(out.pop("_id"))
    return out


SEED_VEHICLES = [
    {
        "name": "Honda Activa 6G",
        "type": "Scooter",
        "brand": "Honda",
        "year": 2022,
        "price": 68000,
        "km": 14500,
        "fuel": "Petrol",
        "owner": "1st Owner",
        "location": "Chennai, TN",
        "verified": True,
        "status": "available",
        "image": "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80",
        "created_at": "2026-12-01T10:00:00Z",
    },
    {
        "name": "Royal Enfield Classic 350",
        "type": "Bike",
        "brand": "Royal Enfield",
        "year": 2021,
        "price": 165000,
        "km": 18200,
        "fuel": "Petrol",
        "owner": "1st Owner",
        "location": "Coimbatore, TN",
        "verified": True,
        "status": "available",
        "image": "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=800&q=80",
        "created_at": "2026-12-02T10:00:00Z",
    },
    {
        "name": "TVS Apache RTR 160",
        "type": "Bike",
        "brand": "TVS",
        "year": 2023,
        "price": 96000,
        "km": 9800,
        "fuel": "Petrol",
        "owner": "1st Owner",
        "location": "Madurai, TN",
        "verified": True,
        "status": "available",
        "image": "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=800&q=80",
        "created_at": "2026-12-03T10:00:00Z",
    },
    {
        "name": "Honda Shine 125",
        "type": "Bike",
        "brand": "Honda",
        "year": 2021,
        "price": 62000,
        "km": 21000,
        "fuel": "Petrol",
        "owner": "1st Owner",
        "location": "Vellore, TN",
        "verified": True,
        "status": "available",
        "image": "https://images.unsplash.com/photo-1449426468159-d96dbf08f19f?auto=format&fit=crop&w=800&q=80",
        "created_at": "2026-12-04T10:00:00Z",
    },
    {
        "name": "Maruti Swift VXi",
        "type": "Car",
        "brand": "Maruti Suzuki",
        "year": 2020,
        "price": 545000,
        "km": 38000,
        "fuel": "Petrol",
        "owner": "1st Owner",
        "location": "Chennai, TN",
        "verified": True,
        "status": "available",
        "image": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80",
        "created_at": "2026-12-05T10:00:00Z",
    },
    {
        "name": "Hyundai i10 Grand",
        "type": "Car",
        "brand": "Hyundai",
        "year": 2019,
        "price": 430000,
        "km": 44500,
        "fuel": "Petrol",
        "owner": "1st Owner",
        "location": "Salem, TN",
        "verified": True,
        "status": "available",
        "image": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
        "created_at": "2026-12-06T10:00:00Z",
    },
    {
        "name": "Toyota Innova Crysta",
        "type": "Car",
        "brand": "Toyota",
        "year": 2020,
        "price": 1590000,
        "km": 62000,
        "fuel": "Diesel",
        "owner": "1st Owner",
        "location": "Trichy, TN",
        "verified": True,
        "status": "available",
        "image": "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=800&q=80",
        "created_at": "2026-12-07T10:00:00Z",
    },
    {
        "name": "Tata Ace Gold",
        "type": "Commercial",
        "brand": "Tata",
        "year": 2021,
        "price": 385000,
        "km": 49000,
        "fuel": "Diesel",
        "owner": "1st Owner",
        "location": "Erode, TN",
        "verified": True,
        "status": "available",
        "image": "https://images.unsplash.com/photo-1519003722824-194d4455a60c?auto=format&fit=crop&w=800&q=80",
        "created_at": "2026-12-08T10:00:00Z",
    },
]

SEED_TESTIMONIALS = [
    {
        "name": "Murugan",
        "city": "Vellore",
        "rating": 5,
        "vehicle": "Honda Shine 125",
        "quote_ta": "விகே எண்டர்பிரைசஸ் மூலம் சிறந்த விலையில் பைக் வாங்கினேன். RC மாற்றமும் விரைவாக முடிந்தது.",
        "quote_en": "Bought a well-maintained bike from VK Enterprises at a fair price. The RC transfer was smooth and quick.",
    },
    {
        "name": "Priya",
        "city": "Chennai",
        "rating": 5,
        "vehicle": "Honda Activa 6G",
        "quote_ta": "முதல் முறையாக ஸ்கூட்டர் வாங்கிய எனக்கு விக்னேஷ் குமார் சார் முழுமையாக உதவினார்.",
        "quote_en": "As a first-time buyer, Vignesh Kumar guided me patiently with transparent inspection and genuine papers.",
    },
    {
        "name": "Senthil",
        "city": "Salem",
        "rating": 5,
        "vehicle": "Maruti Swift VXi",
        "quote_ta": "என் பழைய காருக்கு சரியான மதிப்பீடு கொடுத்து உடனடி பணம் வழங்கினார்கள்.",
        "quote_en": "Got a free valuation and the best resale price for my car with hassle-free documentation.",
    },
    {
        "name": "Karthik",
        "city": "Madurai",
        "rating": 5,
        "vehicle": "Toyota Innova Crysta",
        "quote_ta": "குடும்ப பயணத்திற்கு நம்பகமான கார் கிடைத்தது. கடன் உதவியும் சிறப்பாக இருந்தது.",
        "quote_en": "Found a clean family car with verified history and quick loan assistance. Truly trustworthy service.",
    },
]

SEED_FAQS = [
    {
        "question_ta": "வாகனங்களின் ஆவணங்கள் மற்றும் RC சரிபார்க்கப்பட்டதா?",
        "question_en": "Are all vehicles verified with genuine RC and documents?",
        "answer_ta": "ஆம். VK Enterprises-ல் உள்ள அனைத்து வாகனங்களும் 100% RC, காப்பீடு மற்றும் வண்டி வரலாறு சரிபார்க்கப்பட்ட பிறகே விற்பனைக்கு வைக்கப்படுகின்றன.",
        "answer_en": "Yes. Every vehicle at VK Enterprises undergoes a 100% document check covering RC, insurance, hypothecation clearance, and service history.",
    },
    {
        "question_ta": "எனது பழைய பைக் அல்லது காரை விற்க எவ்வாறு மதிப்பீடு பெறுவது?",
        "question_en": "How do I get a free valuation to sell my bike or car?",
        "answer_ta": "விற்பனைப் படிவத்தை நிரப்பவும் அல்லது +91 86828 01597 என்ற எண்ணில் வாட்ஸ்அப் செய்யவும். இலவச மதிப்பீட்டை உடனே தருவோம்.",
        "answer_en": "Fill out the Sell Your Vehicle form on this page or message us on WhatsApp at +91 86828 01597 for a free, zero-obligation valuation.",
    },
    {
        "question_ta": "RC பெயர் மாற்றம் மற்றும் காப்பீடு வசதி உள்ளதா?",
        "question_en": "Do you handle RC transfer and insurance paperwork?",
        "answer_ta": "ஆம், வாங்குபவர் மற்றும் விற்பவர் இருவருக்கும் முழுமையான RC மாற்றம் மற்றும் காப்பீடு புதுப்பிப்பு சேவையை நாங்கள் செய்கிறோம்.",
        "answer_en": "Yes, we manage end-to-end RTO RC transfer and insurance renewal or transfer paperwork for both buyers and sellers.",
    },
    {
        "question_ta": "வாங்குவதற்கு முன் டெஸ்ட் ரைடு / டெஸ்ட் டிரைவ் செய்யலாமா?",
        "question_en": "Can I take a test ride or test drive before buying?",
        "answer_ta": "நிச்சயமாக! திங்கள் முதல் சனி வரை காலை 9 முதல் மாலை 7 மணிக்குள் நேரில் வந்து சோதனை ஓட்டம் செய்யலாம்.",
        "answer_en": "Of course! Visit us Mon-Sat between 9:00 AM and 7:00 PM with a valid driving license to test ride or test drive any vehicle.",
    },
    {
        "question_ta": "இரண்டாம் கை வாகனங்களுக்கு கடன் (Loan) உதவி கிடைக்குமா?",
        "question_en": "Is loan assistance available for second-hand vehicles?",
        "answer_ta": "ஆம், தகுதியான வாடிக்கையாளர்களுக்கு குறைந்த வட்டியில் எளிய தவணை கடன் ஏற்பாடு செய்து தருகிறோம்.",
        "answer_en": "Yes, we help eligible buyers arrange quick second-hand vehicle finance through trusted partner banks and NBFCs.",
    },
    {
        "question_ta": "விற்பனைக்குப் பிறகும் சேவை ஆதரவு உண்டா?",
        "question_en": "Do you provide after-sales support?",
        "answer_ta": "ஆம், RC கைக்கு வரும் வரை மற்றும் அடிப்படை பராமரிப்பு ஆலோசனைகளுக்கு எப்போதும் தொடர்பு கொள்ளலாம்.",
        "answer_en": "Yes, our team supports you until RC delivery is completed and assists with trusted service and maintenance guidance.",
    },
]


def seed_database() -> None:
    if db["vehicles"].count_documents({}) == 0:
        db["vehicles"].insert_many(SEED_VEHICLES)
    if db["testimonials"].count_documents({}) == 0:
        db["testimonials"].insert_many(SEED_TESTIMONIALS)
    if db["faqs"].count_documents({}) == 0:
        db["faqs"].insert_many(SEED_FAQS)


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()
