const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { DATA_FILE_PATH } = require("../config/env");

const BUSINESS_INFO = {
  businessName: "VK Consultancy",
  brandUpper: "VK CONSULTANCY",
  founder: "Vignesh Kumar",
  phoneDisplay: "+91 86828 01597",
  phoneTel: "tel:+918682801597",
  whatsappUrl: "https://wa.me/918682801597",
  email: "skvigneshskv@gmail.com",
  address: "Tamil Nadu, India",
  hours: "Mon-Sat 9:00 AM - 7:00 PM",
  storyTa:
    "விக்னேஷ் குமார் (Vignesh Kumar) தலைமையில் தொடங்கப்பட்ட VK CONSULTANCY, தமிழ்நாடு முழுவதும் உள்ள குடும்பங்கள், மாணவர்கள், பணியாளர்கள் மற்றும் சிறு வியாபாரிகளுக்கு 100% நம்பகமான பழைய இருசக்கர மற்றும் நான்கு சக்கர வாகனங்களை வழங்கி வருகிறது.",
  storyEn:
    "Led by founder Vignesh Kumar, VK CONSULTANCY helps families, students, working professionals, and small business owners across Tamil Nadu buy and sell inspected second-hand bikes, scooters, cars, and commercial vehicles with complete peace of mind.",
  missionTa:
    "எங்கள் நோக்கம்: நியாயமான விலை, தெளிவான ஆவண சரிபார்ப்பு, மற்றும் மறைமுக கட்டணங்கள் இல்லாத வெளிப்படையான சேவை.",
  missionEn:
    "Our mission is simple: transparent pricing in ₹, 100% verified paperwork, and honest guidance for every buyer and seller.",
  counters: [
    { value: 500, suffix: "+", labelTa: "விற்பனையான வாகனங்கள்", labelEn: "Vehicles Sold" },
    { value: 400, suffix: "+", labelTa: "மகிழ்ச்சியான வாடிக்கையாளர்கள்", labelEn: "Happy Customers" },
    { value: 10, suffix: "+", labelTa: "ஆண்டுகள் அனுபவம்", labelEn: "Years Experience" },
    { value: 100, suffix: "%", labelTa: "ஆவண சரிபார்ப்பு", labelEn: "Document Verification" },
  ],
};

const SERVICES_LIST = [
  {
    id: "verified-vehicles",
    icon: "shield",
    title_ta: "சரிபார்க்கப்பட்ட வாகனங்கள்",
    sub_ta: "Verified Vehicles",
    desc_ta: "முழு இயந்திரம் மற்றும் ஆவண பரிசோதனை.",
    title_en: "Verified Vehicles",
    sub_en: "Multi-point check",
    desc_en: "Thorough mechanical and document verification.",
  },
  {
    id: "rc-transfer",
    icon: "doc",
    title_ta: "RC மாற்றம் & ஆவணங்கள்",
    sub_ta: "RC Transfer & Paperwork",
    desc_ta: "RTO RC பெயர் மாற்றம் முழு உதவி.",
    title_en: "RC Transfer & Paperwork",
    sub_en: "End-to-end RTO support",
    desc_en: "Hassle-free ownership transfer assistance.",
  },
  {
    id: "free-valuation",
    icon: "tag",
    title_ta: "இலவச மதிப்பீடு",
    sub_ta: "Free Valuation",
    desc_ta: "மறைமுக கட்டணம் இல்லாத நியாயமான விலை.",
    title_en: "Free Valuation",
    sub_en: "Honest market quote",
    desc_en: "Zero-obligation valuation for your vehicle.",
  },
  {
    id: "loan-assistance",
    icon: "bank",
    title_ta: "கடன் உதவி",
    sub_ta: "Loan Assistance",
    desc_ta: "குறைந்த வட்டியில் எளிய தவணை கடன்.",
    title_en: "Loan Assistance",
    sub_en: "Easy EMI options",
    desc_en: "Finance support through trusted lending partners.",
  },
  {
    id: "insurance-support",
    icon: "heart",
    title_ta: "காப்பீட்டு உதவி",
    sub_ta: "Insurance Support",
    desc_ta: "காப்பீடு புதுப்பிப்பு மற்றும் பெயர் மாற்றம்.",
    title_en: "Insurance Support",
    sub_en: "Transfer & renewal",
    desc_en: "Quick policy renewal and name transfer.",
  },
  {
    id: "test-ride",
    icon: "key",
    title_ta: "டெஸ்ட் ரைடு / டிரைவ்",
    sub_ta: "Test Ride / Drive",
    desc_ta: "வாங்கும் முன் நேரில் ஓட்டி சரிபார்க்கலாம்.",
    title_en: "Test Ride / Drive",
    sub_en: "Try before you buy",
    desc_en: "Inspect and test drive vehicles in person.",
  },
  {
    id: "best-resale",
    icon: "rupee",
    title_ta: "சிறந்த மறுவிற்பனை விலை",
    sub_ta: "Best Resale Price",
    desc_ta: "உங்கள் பழைய வாகனத்திற்கு அதிகபட்ச மதிப்பு.",
    title_en: "Best Resale Price",
    sub_en: "Top value guaranteed",
    desc_en: "Fair market value when selling your vehicle.",
  },
  {
    id: "after-sales",
    icon: "chat",
    title_ta: "விற்பனைக்குப் பின் சேவை",
    sub_ta: "After-Sales Support",
    desc_ta: "RC கைக்கு வரும் வரை தொடர் வழிகாட்டல்.",
    title_en: "After-Sales Support",
    sub_en: "Help whenever needed",
    desc_en: "Support until RC delivery and service guidance.",
  },
];

const SEED_VEHICLES = [
  {
    id: crypto.randomUUID(),
    name: "Honda Activa 6G",
    type: "Scooter",
    brand: "Honda",
    year: 2022,
    price: 68000,
    km: 14500,
    fuel: "Petrol",
    owner: "1st Owner",
    location: "Chennai, TN",
    verified: true,
    status: "available",
    image: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80",
    created_at: "2026-12-01T10:00:00Z",
  },
  {
    id: crypto.randomUUID(),
    name: "Royal Enfield Classic 350",
    type: "Bike",
    brand: "Royal Enfield",
    year: 2021,
    price: 165000,
    km: 18200,
    fuel: "Petrol",
    owner: "1st Owner",
    location: "Coimbatore, TN",
    verified: true,
    status: "available",
    image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=800&q=80",
    created_at: "2026-12-02T10:00:00Z",
  },
  {
    id: crypto.randomUUID(),
    name: "TVS Apache RTR 160",
    type: "Bike",
    brand: "TVS",
    year: 2023,
    price: 96000,
    km: 9800,
    fuel: "Petrol",
    owner: "1st Owner",
    location: "Madurai, TN",
    verified: true,
    status: "available",
    image: "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=800&q=80",
    created_at: "2026-12-03T10:00:00Z",
  },
  {
    id: crypto.randomUUID(),
    name: "Honda Shine 125",
    type: "Bike",
    brand: "Honda",
    year: 2021,
    price: 62000,
    km: 21000,
    fuel: "Petrol",
    owner: "1st Owner",
    location: "Vellore, TN",
    verified: true,
    status: "available",
    image: "https://images.unsplash.com/photo-1449426468159-d96dbf08f19f?auto=format&fit=crop&w=800&q=80",
    created_at: "2026-12-04T10:00:00Z",
  },
  {
    id: crypto.randomUUID(),
    name: "Maruti Swift VXi",
    type: "Car",
    brand: "Maruti Suzuki",
    year: 2020,
    price: 545000,
    km: 38000,
    fuel: "Petrol",
    owner: "1st Owner",
    location: "Chennai, TN",
    verified: true,
    status: "available",
    image: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80",
    created_at: "2026-12-05T10:00:00Z",
  },
  {
    id: crypto.randomUUID(),
    name: "Hyundai i10 Grand",
    type: "Car",
    brand: "Hyundai",
    year: 2019,
    price: 430000,
    km: 44500,
    fuel: "Petrol",
    owner: "1st Owner",
    location: "Salem, TN",
    verified: true,
    status: "available",
    image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
    created_at: "2026-12-06T10:00:00Z",
  },
  {
    id: crypto.randomUUID(),
    name: "Toyota Innova Crysta",
    type: "Car",
    brand: "Toyota",
    year: 2020,
    price: 1590000,
    km: 62000,
    fuel: "Diesel",
    owner: "1st Owner",
    location: "Trichy, TN",
    verified: true,
    status: "available",
    image: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=800&q=80",
    created_at: "2026-12-07T10:00:00Z",
  },
  {
    id: crypto.randomUUID(),
    name: "Tata Ace Gold",
    type: "Commercial",
    brand: "Tata",
    year: 2021,
    price: 385000,
    km: 49000,
    fuel: "Diesel",
    owner: "1st Owner",
    location: "Erode, TN",
    verified: true,
    status: "available",
    image: "https://images.unsplash.com/photo-1519003722824-194d4455a60c?auto=format&fit=crop&w=800&q=80",
    created_at: "2026-12-08T10:00:00Z",
  },
];

const SEED_TESTIMONIALS = [
  {
    id: crypto.randomUUID(),
    name: "Murugan",
    city: "Vellore",
    rating: 5,
    vehicle: "Honda Shine 125",
    quote_ta: "விகே கன்சல்டன்சி மூலம் சிறந்த விலையில் பைக் வாங்கினேன். RC மாற்றமும் விரைவாக முடிந்தது.",
    quote_en: "Bought a well-maintained bike from VK Consultancy at a fair price. The RC transfer was smooth and quick.",
  },
  {
    id: crypto.randomUUID(),
    name: "Priya",
    city: "Chennai",
    rating: 5,
    vehicle: "Honda Activa 6G",
    quote_ta: "முதல் முறையாக ஸ்கூட்டர் வாங்கிய எனக்கு விக்னேஷ் குமார் சார் முழுமையாக உதவினார்.",
    quote_en: "As a first-time buyer, Vignesh Kumar guided me patiently with transparent inspection and genuine papers.",
  },
  {
    id: crypto.randomUUID(),
    name: "Senthil",
    city: "Salem",
    rating: 5,
    vehicle: "Maruti Swift VXi",
    quote_ta: "என் பழைய காருக்கு சரியான மதிப்பீடு கொடுத்து உடனடி பணம் வழங்கினார்கள்.",
    quote_en: "Got a free valuation and the best resale price for my car with hassle-free documentation.",
  },
  {
    id: crypto.randomUUID(),
    name: "Karthik",
    city: "Madurai",
    rating: 5,
    vehicle: "Toyota Innova Crysta",
    quote_ta: "குடும்ப பயணத்திற்கு நம்பகமான கார் கிடைத்தது. கடன் உதவியும் சிறப்பாக இருந்தது.",
    quote_en: "Found a clean family car with verified history and quick loan assistance. Truly trustworthy service.",
  },
];

const SEED_FAQS = [
  {
    id: crypto.randomUUID(),
    question_ta: "வாகனங்களின் ஆவணங்கள் மற்றும் RC சரிபார்க்கப்பட்டதா?",
    question_en: "Are all vehicles verified with genuine RC and documents?",
    answer_ta: "ஆம். VK CONSULTANCY-ல் உள்ள அனைத்து வாகனங்களும் 100% RC, காப்பீடு மற்றும் வண்டி வரலாறு சரிபார்க்கப்பட்ட பிறகே விற்பனைக்கு வைக்கப்படுகின்றன.",
    answer_en: "Yes. Every vehicle at VK Consultancy undergoes a 100% document check covering RC, insurance, hypothecation clearance, and service history.",
  },
  {
    id: crypto.randomUUID(),
    question_ta: "எனது பழைய பைக் அல்லது காரை விற்க எவ்வாறு மதிப்பீடு பெறுவது?",
    question_en: "How do I get a free valuation to sell my bike or car?",
    answer_ta: "விற்பனைப் படிவத்தை நிரப்பவும் அல்லது +91 86828 01597 என்ற எண்ணில் வாட்ஸ்அப் செய்யவும். இலவச மதிப்பீட்டை உடனே தருவோம்.",
    answer_en: "Fill out the Sell Your Vehicle form on this page or message us on WhatsApp at +91 86828 01597 for a free, zero-obligation valuation.",
  },
  {
    id: crypto.randomUUID(),
    question_ta: "RC பெயர் மாற்றம் மற்றும் காப்பீடு வசதி உள்ளதா?",
    question_en: "Do you handle RC transfer and insurance paperwork?",
    answer_ta: "ஆம், வாங்குபவர் மற்றும் விற்பவர் இருவருக்கும் முழுமையான RC மாற்றம் மற்றும் காப்பீடு புதுப்பிப்பு சேவையை நாங்கள் செய்கிறோம்.",
    answer_en: "Yes, we manage end-to-end RTO RC transfer and insurance renewal or transfer paperwork for both buyers and sellers.",
  },
  {
    id: crypto.randomUUID(),
    question_ta: "வாங்குவதற்கு முன் டெஸ்ட் ரைடு / டெஸ்ட் டிரைவ் செய்யலாமா?",
    question_en: "Can I take a test ride or test drive before buying?",
    answer_ta: "நிச்சயமாக! திங்கள் முதல் சனி வரை காலை 9 முதல் மாலை 7 மணிக்குள் நேரில் வந்து சோதனை ஓட்டம் செய்யலாம்.",
    answer_en: "Of course! Visit us Mon-Sat between 9:00 AM and 7:00 PM with a valid driving license to test ride or test drive any vehicle.",
  },
  {
    id: crypto.randomUUID(),
    question_ta: "இரண்டாம் கை வாகனங்களுக்கு கடன் (Loan) உதவி கிடைக்குமா?",
    question_en: "Is loan assistance available for second-hand vehicles?",
    answer_ta: "ஆம், தகுதியான வாடிக்கையாளர்களுக்கு குறைந்த வட்டியில் எளிய தவணை கடன் ஏற்பாடு செய்து தருகிறோம்.",
    answer_en: "Yes, we help eligible buyers arrange quick second-hand vehicle finance through trusted partner banks and NBFCs.",
  },
  {
    id: crypto.randomUUID(),
    question_ta: "விற்பனைக்குப் பிறகும் சேவை ஆதரவு உண்டா?",
    question_en: "Do you provide after-sales support?",
    answer_ta: "ஆம், RC கைக்கு வரும் வரை மற்றும் அடிப்படை பராமரிப்பு ஆலோசனைகளுக்கு எப்போதும் தொடர்பு கொள்ளலாம்.",
    answer_en: "Yes, our team supports you until RC delivery is completed and assists with trusted service and maintenance guidance.",
  },
];

function ensureStoreFile() {
  const dir = path.dirname(DATA_FILE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE_PATH)) {
    const initialData = {
      vehicles: SEED_VEHICLES,
      testimonials: SEED_TESTIMONIALS,
      faqs: SEED_FAQS,
      sell_requests: [],
      contacts: [],
    };
    fs.writeFileSync(DATA_FILE_PATH, JSON.stringify(initialData, null, 2), "utf8");
  }
}

function readStore() {
  ensureStoreFile();
  const parsed = JSON.parse(fs.readFileSync(DATA_FILE_PATH, "utf8"));
  let dirty = false;
  if (!Array.isArray(parsed.vehicles) || parsed.vehicles.length === 0) {
    parsed.vehicles = SEED_VEHICLES;
    dirty = true;
  }
  if (!Array.isArray(parsed.testimonials) || parsed.testimonials.length === 0) {
    parsed.testimonials = SEED_TESTIMONIALS;
    dirty = true;
  }
  if (!Array.isArray(parsed.faqs) || parsed.faqs.length === 0) {
    parsed.faqs = SEED_FAQS;
    dirty = true;
  }
  if (!Array.isArray(parsed.sell_requests)) {
    parsed.sell_requests = [];
    dirty = true;
  }
  if (!Array.isArray(parsed.contacts)) {
    parsed.contacts = [];
    dirty = true;
  }
  if (dirty) {
    writeStore(parsed);
  }
  return parsed;
}

function writeStore(data) {
  const dir = path.dirname(DATA_FILE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(DATA_FILE_PATH, JSON.stringify(data, null, 2), "utf8");
}

module.exports = {
  BUSINESS_INFO,
  SERVICES_LIST,
  ensureStoreFile,
  readStore,
  writeStore,
};
