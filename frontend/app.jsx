const { useState, useEffect, useRef, useMemo } = React;

const PHONE_DISPLAY = "+91 86828 01597";
const PHONE_TEL = "tel:+918682801597";
const WHATSAPP_URL = "https://wa.me/918682801597";
const EMAIL_ADDRESS = "skvigneshskv@gmail.com";

const API_BASE_URL = (
  (typeof window !== "undefined" && window.__VK_CONFIG__ && window.__VK_CONFIG__.API_BASE_URL) ||
  (typeof document !== "undefined" &&
    document.querySelector('meta[name="vk-api-base-url"]')?.getAttribute("content")) ||
  ""
).replace(/\/+$/, "");

const apiUrl = (path) => `${API_BASE_URL}${path}`;

const MAROON_FALLBACK_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400">
      <rect width="600" height="400" fill="#7B1E1E"/>
      <circle cx="300" cy="175" r="64" fill="none" stroke="#F2A900" stroke-width="5"/>
      <path d="M265 175h70M300 140v70" stroke="#F2A900" stroke-width="4" stroke-linecap="round"/>
      <text x="300" y="280" text-anchor="middle" fill="#FFF8EC" font-family="Poppins, sans-serif" font-size="26" font-weight="700">VK CONSULTANCY</text>
      <text x="300" y="312" text-anchor="middle" fill="#F2A900" font-family="Poppins, sans-serif" font-size="16">Verified Pre-Owned Vehicle</text>
    </svg>`
  );

const HERO_IMAGE_URL =
  "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1400&q=80";
const ABOUT_IMAGE_URL =
  "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1000&q=80";

const DEFAULT_BRANDS = [
  "Honda",
  "Royal Enfield",
  "TVS",
  "Maruti Suzuki",
  "Hyundai",
  "Toyota",
  "Tata",
];

const formatINR = (amount) => "₹" + Number(amount || 0).toLocaleString("en-IN");
const formatKm = (km) => Number(km || 0).toLocaleString("en-IN") + " km";

const normalizePath = (pathname) => {
  const clean = (pathname || "/").replace(/\/+$/, "") || "/";
  if (clean === "/buy") return "/vehicles";
  if (clean === "/services") return "/about";
  return clean;
};

const TEXT = {
  ta: {
    nav: {
      home: "முகப்பு",
      buy: "வாங்க",
      sell: "விற்க",
      about: "எங்களை பற்றி",
      faq: "கேள்விகள்",
      contact: "தொடர்பு",
      callNow: "அழைக்கவும்",
    },
    hero: {
      badge: "தமிழ்நாடு முழுவதும் நம்பகமான சேவை • Verified Pre-Owned Vehicles",
      titleTa: "உங்கள் கனவு வாகனம், நம்பகமான விலையில்",
      titleEn: "Your Dream Vehicle at a Trusted Price",
      subtitle:
        "குடும்பங்கள், மாணவர்கள் மற்றும் தொழில்முனைவோருக்கான சரிபார்க்கப்பட்ட பழைய பைக்குகள், கார்கள் மற்றும் ஸ்கூட்டர்கள்.",
      buyBtn: "வாகனம் வாங்க",
      sellBtn: "வாகனம் விற்க",
      typeLabel: "வகை",
      brandLabel: "பிராண்ட்",
      budgetLabel: "பட்ஜெட்",
      searchBtn: "தேடுங்கள்",
      allTypes: "அனைத்து வகைகளும்",
      allBrands: "அனைத்து பிராண்ட்களும்",
      anyBudget: "எல்லா விலையும்",
      featuredTa: "சிறப்பு வாகனங்கள்",
      featuredEn: "Featured Verified Vehicles",
      viewAllBtn: "அனைத்து வாகனங்களையும் பார்க்க →",
      sellBannerTitle: "உங்கள் பழைய வாகனத்தை விற்க வேண்டுமா?",
      sellBannerDesc: "இலவச மதிப்பீடு, நியாயமான விலை மற்றும் உடனடி RC பெயர் மாற்றம்.",
    },
    vehicles: {
      titleTa: "சிறந்த வாகனங்கள்",
      titleEn: "Verified Vehicles Ready for You",
      searchPlaceholder: "பெயர், பிராண்ட் அல்லது ஊர் தேடுக...",
      budgetFilter: "அதிகபட்ச விலை",
      sortNewest: "புதிய மாடல்",
      sortPrice: "விலை: குறைவு முதல் அதிகம்",
      sortKm: "குறைந்த கிலோமீட்டர்",
      tabs: [
        { key: "All", label: "அனைத்தும் (All)" },
        { key: "Bike", label: "பைக்குகள் (Bikes)" },
        { key: "Car", label: "கார்கள் (Cars)" },
        { key: "Scooter", label: "ஸ்கூட்டர்கள் (Scooters)" },
        { key: "Commercial", label: "வணிக வாகனம் (Commercial)" },
      ],
      verified: "சரிபார்க்கப்பட்டது",
      sold: "விற்கப்பட்டது",
      whatsappBtn: "வாட்ஸ்அப்பில் கேட்க",
      empty: "வாகனங்கள் எதுவும் கிடைக்கவில்லை. வடிகட்டிகளை மாற்றி முயற்சிக்கவும்.",
      clearFilters: "வடிகட்டிகளை நீக்கு",
      loadError: "வாகனங்களை ஏற்ற முடியவில்லை. மீண்டும் முயற்சிக்கவும்.",
    },
    sell: {
      titleTa: "உங்கள் வாகனத்தை விற்க வேண்டுமா? இலவச மதிப்பீடு பெறுங்கள்",
      titleEn: "Want to Sell Your Vehicle? Get a Free Valuation Today",
      subtitle: "நியாயமான விலை, உடனடி கட்டணம் மற்றும் முழுமையான RC பெயர் மாற்ற உதவி.",
      name: "உங்கள் பெயர்",
      phone: "தொலைபேசி எண்",
      vehicleType: "வாகன வகை",
      brandModel: "பிராண்ட் & மாடல் (எ.கா. Honda Activa 6G)",
      year: "ஆண்டு",
      km: "ஓடிய கிலோமீட்டர் (Km)",
      expectedPrice: "எதிர்பார்க்கும் விலை (₹)",
      photoUrl: "புகைப்பட இணைப்பு (Photo URL)",
      photoUpload: "அல்லது புகைப்படம் பதிவேற்றவும்",
      submit: "இலவச மதிப்பீடு பெறுக",
      submitting: "அனுப்பப்படுகிறது...",
      thanksTitle: "நன்றி! உங்கள் விவரம் பெறப்பட்டது",
      thanksBody:
        "எங்கள் VK CONSULTANCY குழுவினர் விரைவில் உங்கள் வாகனத்திற்கு சிறந்த விலையுடன் தொடர்பு கொள்வார்கள்.",
      close: "சரி",
      stepsTitle: "வாகனம் விற்பது எப்படி? (3 எளிய படிகள்)",
      steps: [
        { num: "1", title: "விவரம் பதிவிடுங்கள்", desc: "வாகன விவரம் மற்றும் எதிர்பார்க்கும் விலையை உள்ளிடவும்." },
        { num: "2", title: "இலவச மதிப்பீடு", desc: "எங்கள் குழு சரிபார்த்து சிறந்த விலையை வழங்கும்." },
        { num: "3", title: "உடனடி பணம் & RC", desc: "உடனடி கட்டணம் மற்றும் பாதுகாப்பான RC மாற்றம்." },
      ],
    },
    about: {
      titleTa: "VK CONSULTANCY பற்றி & எங்கள் சேவைகள்",
      titleEn: "About VK CONSULTANCY & Our Services",
      story:
        "விக்னேஷ் குமார் (Vignesh Kumar) தலைமையில் தொடங்கப்பட்ட VK CONSULTANCY, தமிழ்நாடு முழுவதும் உள்ள குடும்பங்கள், மாணவர்கள், பணியாளர்கள் மற்றும் சிறு வியாபாரிகளுக்கு 100% நம்பகமான பழைய இருசக்கர மற்றும் நான்கு சக்கர வாகனங்களை வழங்கி வருகிறது.",
      mission:
        "எங்கள் நோக்கம்: நியாயமான விலை, தெளிவான ஆவண சரிபார்ப்பு, மற்றும் மறைமுக கட்டணங்கள் இல்லாத வெளிப்படையான சேவை.",
      counters: [
        { value: 500, suffix: "+", labelTa: "விற்பனையான வாகனங்கள்", labelEn: "Vehicles Sold" },
        { value: 400, suffix: "+", labelTa: "மகிழ்ச்சியான வாடிக்கையாளர்கள்", labelEn: "Happy Customers" },
        { value: 10, suffix: "+", labelTa: "ஆண்டுகள் அனுபவம்", labelEn: "Years Experience" },
        { value: 100, suffix: "%", labelTa: "ஆவண சரிபார்ப்பு", labelEn: "Document Verification" },
      ],
    },
    services: {
      titleTa: "எங்கள் சேவைகள்",
      titleEn: "Complete Support for Buying & Selling",
      items: [
        { icon: "shield", title: "சரிபார்க்கப்பட்ட வாகனங்கள்", sub: "Verified Vehicles", desc: "முழு இயந்திரம் மற்றும் ஆவண பரிசோதனை." },
        { icon: "doc", title: "RC மாற்றம் & ஆவணங்கள்", sub: "RC Transfer & Paperwork", desc: "RTO RC பெயர் மாற்றம் முழு உதவி." },
        { icon: "tag", title: "இலவச மதிப்பீடு", sub: "Free Valuation", desc: "மறைமுக கட்டணம் இல்லாத நியாயமான விலை." },
        { icon: "bank", title: "கடன் உதவி", sub: "Loan Assistance", desc: "குறைந்த வட்டியில் எளிய தவணை கடன்." },
        { icon: "heart", title: "காப்பீட்டு உதவி", sub: "Insurance Support", desc: "காப்பீடு புதுப்பிப்பு மற்றும் பெயர் மாற்றம்." },
        { icon: "key", title: "டெஸ்ட் ரைடு / டிரைவ்", sub: "Test Ride / Drive", desc: "வாங்கும் முன் நேரில் ஓட்டி சரிபார்க்கலாம்." },
        { icon: "rupee", title: "சிறந்த மறுவிற்பனை விலை", sub: "Best Resale Price", desc: "உங்கள் பழைய வாகனத்திற்கு அதிகபட்ச மதிப்பு." },
        { icon: "chat", title: "விற்பனைக்குப் பின் சேவை", sub: "After-Sales Support", desc: "RC கைக்கு வரும் வரை தொடர் வழிகாட்டல்." },
      ],
    },
    testimonials: {
      titleTa: "வாடிக்கையாளர் கருத்துக்கள்",
      titleEn: "Real Stories from Happy Buyers & Sellers",
    },
    faq: {
      titleTa: "அடிக்கடி கேட்கப்படும் கேள்விகள்",
      titleEn: "Frequently Asked Questions",
      stillQuestions: "மேலும் சந்தேகங்கள் உள்ளதா? எங்களைத் தொடர்பு கொள்ளுங்கள்.",
    },
    contact: {
      titleTa: "தொடர்பு கொள்ள",
      titleEn: "Visit Us or Send a Message",
      name: "பெயர்",
      phone: "தொலைபேசி எண்",
      email: "மின்னஞ்சல் (Email)",
      message: "உங்கள் செய்தி",
      submit: "செய்தி அனுப்பவும்",
      submitting: "அனுப்பப்படுகிறது...",
      success: "நன்றி! உங்கள் செய்தி வெற்றிகரமாக அனுப்பப்பட்டது. விரைவில் தொடர்பு கொள்வோம்.",
      hoursLabel: "வேலை நேரம்",
      addressLabel: "முகவரி",
      founderLabel: "நிறுவனர்",
    },
  },
  en: {
    nav: {
      home: "Home",
      buy: "Buy",
      sell: "Sell",
      about: "About",
      faq: "FAQ",
      contact: "Contact",
      callNow: "Call Now",
    },
    hero: {
      badge: "Trusted Across Tamil Nadu • Verified Pre-Owned Vehicles",
      titleTa: "உங்கள் கனவு வாகனம், நம்பகமான விலையில்",
      titleEn: "Your Dream Vehicle at a Trusted Price",
      subtitle:
        "Quality-checked second-hand bikes, cars, scooters & commercial vehicles for families, students, and business owners.",
      buyBtn: "Buy a Vehicle",
      sellBtn: "Sell Your Vehicle",
      typeLabel: "Type",
      brandLabel: "Brand",
      budgetLabel: "Budget",
      searchBtn: "Search",
      allTypes: "All Types",
      allBrands: "All Brands",
      anyBudget: "Any Budget",
      featuredTa: "சிறப்பு வாகனங்கள்",
      featuredEn: "Featured Verified Vehicles",
      viewAllBtn: "View All Vehicles →",
      sellBannerTitle: "Want to Sell Your Bike or Car?",
      sellBannerDesc: "Get a free valuation, fair ₹ market offer, and fast RC transfer.",
    },
    vehicles: {
      titleTa: "சிறந்த வாகனங்கள்",
      titleEn: "Verified Vehicles Ready for You",
      searchPlaceholder: "Search model, brand or city...",
      budgetFilter: "Max Budget",
      sortNewest: "Newest First",
      sortPrice: "Price: Low to High",
      sortKm: "Lowest Kilometers",
      tabs: [
        { key: "All", label: "All" },
        { key: "Bike", label: "Bikes" },
        { key: "Car", label: "Cars" },
        { key: "Scooter", label: "Scooters" },
        { key: "Commercial", label: "Commercial" },
      ],
      verified: "Verified",
      sold: "Sold",
      whatsappBtn: "Enquire on WhatsApp",
      empty: "No vehicles found matching your filters.",
      clearFilters: "Clear Filters",
      loadError: "Unable to load vehicles right now. Please try again.",
    },
    sell: {
      titleTa: "உங்கள் வாகனத்தை விற்க வேண்டுமா? இலவச மதிப்பீடு பெறுங்கள்",
      titleEn: "Want to Sell Your Vehicle? Get a Free Valuation",
      subtitle: "Fair market price, fast payout, and hassle-free RC transfer handled for you.",
      name: "Your Name",
      phone: "Mobile Number",
      vehicleType: "Vehicle Type",
      brandModel: "Brand & Model (e.g. Honda Activa 6G)",
      year: "Year",
      km: "Kilometers Driven",
      expectedPrice: "Expected Price (₹)",
      photoUrl: "Photo URL (optional)",
      photoUpload: "Or Upload Vehicle Photo",
      submit: "Get Free Valuation",
      submitting: "Submitting...",
      thanksTitle: "Thank You! Request Received",
      thanksBody:
        "Founder Vignesh Kumar and the VK CONSULTANCY team will contact you shortly with a free valuation.",
      close: "Done",
      stepsTitle: "How Selling Works (3 Simple Steps)",
      steps: [
        { num: "1", title: "Submit Details", desc: "Share your vehicle model, year, km, and expected price." },
        { num: "2", title: "Free Valuation", desc: "Our team inspects and offers a fair, transparent price." },
        { num: "3", title: "Fast Payout & RC", desc: "Quick payment and complete RTO RC transfer handled." },
      ],
    },
    about: {
      titleTa: "VK CONSULTANCY பற்றி & எங்கள் சேவைகள்",
      titleEn: "About VK CONSULTANCY & Services",
      story:
        "Led by founder Vignesh Kumar, VK CONSULTANCY helps families, students, working professionals, and small business owners across Tamil Nadu buy and sell inspected second-hand bikes, scooters, cars, and commercial vehicles with complete peace of mind.",
      mission:
        "Our mission is simple: transparent pricing in ₹, 100% verified paperwork, and honest guidance for every buyer and seller.",
      counters: [
        { value: 500, suffix: "+", labelTa: "விற்பனையான வாகனங்கள்", labelEn: "Vehicles Sold" },
        { value: 400, suffix: "+", labelTa: "மகிழ்ச்சியான வாடிக்கையாளர்கள்", labelEn: "Happy Customers" },
        { value: 10, suffix: "+", labelTa: "ஆண்டுகள் அனுபவம்", labelEn: "Years Experience" },
        { value: 100, suffix: "%", labelTa: "ஆவண சரிபார்ப்பு", labelEn: "Document Verification" },
      ],
    },
    services: {
      titleTa: "எங்கள் சேவைகள்",
      titleEn: "Complete Support for Buying & Selling",
      items: [
        { icon: "shield", title: "Verified Vehicles", sub: "Multi-point check", desc: "Thorough mechanical and document verification." },
        { icon: "doc", title: "RC Transfer & Paperwork", sub: "End-to-end RTO support", desc: "Hassle-free ownership transfer assistance." },
        { icon: "tag", title: "Free Valuation", sub: "Honest market quote", desc: "Zero-obligation valuation for your vehicle." },
        { icon: "bank", title: "Loan Assistance", sub: "Easy EMI options", desc: "Finance support through trusted lending partners." },
        { icon: "heart", title: "Insurance Support", sub: "Transfer & renewal", desc: "Quick policy renewal and name transfer." },
        { icon: "key", title: "Test Ride / Drive", sub: "Try before you buy", desc: "Inspect and test drive vehicles in person." },
        { icon: "rupee", title: "Best Resale Price", sub: "Top value guaranteed", desc: "Fair market value when selling your vehicle." },
        { icon: "chat", title: "After-Sales Support", sub: "Help whenever needed", desc: "Support until RC delivery and service guidance." },
      ],
    },
    testimonials: {
      titleTa: "வாடிக்கையாளர் கருத்துக்கள்",
      titleEn: "Customer Testimonials",
    },
    faq: {
      titleTa: "அடிக்கடி கேட்கப்படும் கேள்விகள்",
      titleEn: "Frequently Asked Questions",
      stillQuestions: "Still have questions? Reach out to our team directly.",
    },
    contact: {
      titleTa: "தொடர்பு கொள்ள",
      titleEn: "Contact VK CONSULTANCY",
      name: "Your Name",
      phone: "Phone Number",
      email: "Email Address",
      message: "Your Message",
      submit: "Send Message",
      submitting: "Sending...",
      success: "Thank you! Your message has been saved. We will get back to you soon.",
      hoursLabel: "Working Hours",
      addressLabel: "Address",
      founderLabel: "Founder",
    },
  },
};

function KolamDivider() {
  return (
    <div className="w-full py-4 flex items-center justify-center overflow-hidden select-none" aria-hidden="true">
      <div className="h-[1px] flex-1 max-w-[220px] bg-gradient-to-r from-transparent to-[#7B1E1E]/40" />
      <svg className="mx-4 w-28 h-6 text-[#7B1E1E]" viewBox="0 0 120 24" fill="none">
        <circle cx="60" cy="12" r="4" fill="#F2A900" />
        <circle cx="32" cy="12" r="2.5" fill="#7B1E1E" />
        <circle cx="88" cy="12" r="2.5" fill="#7B1E1E" />
        <path
          d="M12 12 C22 2, 42 2, 52 12 C42 22, 22 22, 12 12 Z M68 12 C78 2, 98 2, 108 12 C98 22, 78 22, 68 12 Z"
          stroke="#7B1E1E"
          strokeWidth="1.5"
        />
        <path d="M52 12 Q60 2 68 12 Q60 22 52 12 Z" stroke="#F2A900" strokeWidth="1.5" />
      </svg>
      <div className="h-[1px] flex-1 max-w-[220px] bg-gradient-to-l from-transparent to-[#7B1E1E]/40" />
    </div>
  );
}

function ServiceIcon({ name }) {
  const props = { className: "w-7 h-7 text-[#7B1E1E]", fill: "none", viewBox: "0 0 24 24", stroke: "currentColor", strokeWidth: 2 };
  switch (name) {
    case "shield":
      return <svg {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M12 3l7 4v5c0 5-3.5 8.5-7 9-3.5-.5-7-4-7-9V7l7-4z" /><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" /></svg>;
    case "doc":
      return <svg {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M7 3h7l5 5v13a1 1 0 01-1 1H7a1 1 0 01-1-1V4a1 1 0 011-1z" /><path strokeLinecap="round" strokeLinejoin="round" d="M14 3v5h5M9 13h6M9 17h4" /></svg>;
    case "tag":
      return <svg {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M3 11l8.586 8.586a2 2 0 002.828 0l6.172-6.172a2 2 0 000-2.828L12 2H5a2 2 0 00-2 2v7z" /></svg>;
    case "bank":
      return <svg {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M4 10l8-6 8 6M6 10v8M10 10v8M14 10v8M18 10v8M3 20h18" /></svg>;
    case "heart":
      return <svg {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M12 21s-7-4.35-9-9a5.25 5.25 0 019-4.5A5.25 5.25 0 0121 12c-2 4.65-9 9-9 9z" /></svg>;
    case "key":
      return <svg {...props}><circle cx="7.5" cy="15.5" r="4.5" /><path strokeLinecap="round" strokeLinejoin="round" d="M11 12l9-9m-3 3l3 3" /></svg>;
    case "rupee":
      return <svg {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M6 5h12M6 9h12M9 5c3 0 5 2 5 4s-2 4-5 4H7l7 7" /></svg>;
    default:
      return <svg {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M8 10h8M8 14h5m-8 6l3-3h11a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v14z" /></svg>;
  }
}

function AnimatedCounter({ target, suffix }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !started.current) {
          started.current = true;
          const start = performance.now();
          const duration = 950;
          const step = (now) => {
            const p = Math.min((now - start) / duration, 1);
            setCount(Math.round(p * target));
            if (p < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.25 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [target]);

  return (
    <span ref={ref} className="text-3xl md:text-4xl font-extrabold text-[#7B1E1E]">
      {count}
      {suffix}
    </span>
  );
}

function SectionHeading({ ta, en, as = "h2" }) {
  const Tag = as;
  return (
    <div className="text-center mb-8 md:mb-10">
      <Tag className="text-2xl md:text-3xl font-extrabold text-[#7B1E1E] leading-snug">{ta}</Tag>
      <p className="text-base md:text-lg font-medium text-[#222222]/80 mt-1">{en}</p>
      <div className="w-20 h-1 bg-[#F2A900] mx-auto mt-3 rounded-full" />
    </div>
  );
}

function VehicleCard({ v, t }) {
  const isSold = v.status === "sold";
  const waMsg = encodeURIComponent(
    `Vanakkam VK CONSULTANCY! I am interested in ${v.name} (${v.year}) listed at ${formatINR(v.price)}.`
  );
  return (
    <article className="card-vk overflow-hidden flex flex-col">
      <div className="relative h-48 bg-[#7B1E1E]">
        <img
          src={v.image || MAROON_FALLBACK_SVG}
          alt={`${v.name} (${v.year})`}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = MAROON_FALLBACK_SVG;
          }}
          className="w-full h-full object-cover"
        />
        {v.verified && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#F2A900] text-[#222222] text-xs font-bold shadow">
            ✓ {t.vehicles.verified}
          </span>
        )}
        {isSold && (
          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#7B1E1E] text-white text-xs font-bold shadow">
            {t.vehicles.sold}
          </span>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-bold text-lg text-[#222222] leading-snug">{v.name}</h3>
          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#FFF8EC] text-[#7B1E1E] shrink-0">
            {v.year}
          </span>
        </div>

        <p className="text-2xl font-extrabold text-[#7B1E1E] mt-2">{formatINR(v.price)}</p>

        <div className="grid grid-cols-2 gap-y-1.5 gap-x-2 text-sm text-[#222222]/80 mt-3 mb-4">
          <span>🛣️ {formatKm(v.km)}</span>
          <span>⛽ {v.fuel}</span>
          <span>👤 {v.owner}</span>
          <span>📍 {v.location}</span>
        </div>

        {isSold ? (
          <button
            type="button"
            disabled
            aria-disabled="true"
            className="mt-auto w-full text-center py-2.5 rounded-xl font-bold text-sm bg-gray-200 text-gray-500 cursor-not-allowed"
          >
            {t.vehicles.sold}
          </button>
        ) : (
          <a
            href={`${WHATSAPP_URL}?text=${waMsg}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-auto w-full text-center py-2.5 rounded-xl font-bold text-sm btn-maroon"
          >
            💬 {t.vehicles.whatsappBtn}
          </a>
        )}
      </div>
    </article>
  );
}

function HomePage({ t, lang, navigate, onQuickSearch }) {
  const [heroType, setHeroType] = useState("All");
  const [heroBrand, setHeroBrand] = useState("All");
  const [heroBudget, setHeroBudget] = useState("");
  const [featured, setFeatured] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [carouselIdx, setCarouselIdx] = useState(0);

  useEffect(() => {
    fetch(apiUrl("/api/vehicles"))
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => setFeatured((d.vehicles || []).slice(0, 4)))
      .catch(() => setFeatured([]));
    fetch(apiUrl("/api/testimonials"))
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => setTestimonials(d.testimonials || []))
      .catch(() => setTestimonials([]));
  }, []);

  const brandOptions = useMemo(() => {
    const set = new Set(DEFAULT_BRANDS);
    featured.forEach((v) => v.brand && set.add(v.brand));
    return ["All", ...Array.from(set)];
  }, [featured]);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    onQuickSearch({ type: heroType, brand: heroBrand, maxPrice: heroBudget });
    navigate("/vehicles");
  };

  return (
    <>
      {/* Hero Banner */}
      <section
        className="relative bg-[#7B1E1E] text-white overflow-hidden"
        style={{
          backgroundImage: `linear-gradient(125deg, rgba(123,30,30,0.93), rgba(90,18,18,0.86)), url('${HERO_IMAGE_URL}')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="max-w-7xl mx-auto px-4 py-14 md:py-20">
          <span className="inline-block px-4 py-1.5 rounded-full bg-[#F2A900] text-[#222222] text-sm font-bold mb-5">
            {t.hero.badge}
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold leading-tight max-w-4xl">
            {t.hero.titleTa}
          </h1>
          <p className="text-xl md:text-2xl font-semibold text-[#F2A900] mt-2">
            {t.hero.titleEn}
          </p>
          <p className="mt-4 text-base md:text-lg text-[#FFF8EC]/90 max-w-2xl">
            {t.hero.subtitle}
          </p>

          <div className="mt-7 flex flex-wrap gap-4">
            <a
              href="/vehicles"
              onClick={(e) => {
                e.preventDefault();
                navigate("/vehicles");
              }}
              className="px-7 py-3.5 rounded-full bg-[#F2A900] text-[#222222] font-bold text-base shadow-lg hover:bg-white transition"
            >
              {t.hero.buyBtn}
            </a>
            <a
              href="/sell"
              onClick={(e) => {
                e.preventDefault();
                navigate("/sell");
              }}
              className="px-7 py-3.5 rounded-full border-2 border-[#FFF8EC] text-[#FFF8EC] font-bold text-base hover:bg-[#FFF8EC] hover:text-[#7B1E1E] transition"
            >
              {t.hero.sellBtn}
            </a>
          </div>

          <form
            onSubmit={handleHeroSearch}
            className="mt-10 bg-white text-[#222222] p-4 md:p-5 rounded-[16px] shadow-xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end"
          >
            <div>
              <label htmlFor="hero-type" className="block text-sm font-semibold text-[#7B1E1E] mb-1">
                {t.hero.typeLabel}
              </label>
              <select
                id="hero-type"
                value={heroType}
                onChange={(e) => setHeroType(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#7B1E1E]/25 bg-[#FFF8EC]/50 focus:outline-none focus:border-[#7B1E1E]"
              >
                <option value="All">{t.hero.allTypes}</option>
                <option value="Bike">Bikes</option>
                <option value="Scooter">Scooters</option>
                <option value="Car">Cars</option>
                <option value="Commercial">Commercial</option>
              </select>
            </div>
            <div>
              <label htmlFor="hero-brand" className="block text-sm font-semibold text-[#7B1E1E] mb-1">
                {t.hero.brandLabel}
              </label>
              <select
                id="hero-brand"
                value={heroBrand}
                onChange={(e) => setHeroBrand(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#7B1E1E]/25 bg-[#FFF8EC]/50 focus:outline-none focus:border-[#7B1E1E]"
              >
                {brandOptions.map((b) => (
                  <option key={b} value={b}>
                    {b === "All" ? t.hero.allBrands : b}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="hero-budget" className="block text-sm font-semibold text-[#7B1E1E] mb-1">
                {t.hero.budgetLabel}
              </label>
              <select
                id="hero-budget"
                value={heroBudget}
                onChange={(e) => setHeroBudget(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#7B1E1E]/25 bg-[#FFF8EC]/50 focus:outline-none focus:border-[#7B1E1E]"
              >
                <option value="">{t.hero.anyBudget}</option>
                <option value="100000">Under ₹1,00,000</option>
                <option value="200000">Under ₹2,00,000</option>
                <option value="500000">Under ₹5,00,000</option>
                <option value="1000000">Under ₹10,00,000</option>
                <option value="2000000">Under ₹20,00,000</option>
              </select>
            </div>
            <button type="submit" className="btn-maroon w-full py-3 rounded-xl font-bold text-base">
              {t.hero.searchBtn}
            </button>
          </form>
        </div>
      </section>

      <KolamDivider />

      {/* Featured Vehicles Preview */}
      <section className="max-w-7xl mx-auto px-4 py-8 w-full">
        <SectionHeading ta={t.hero.featuredTa} en={t.hero.featuredEn} />
        {featured.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featured.map((v) => (
              <VehicleCard key={v.id} v={v} t={t} />
            ))}
          </div>
        )}
        <div className="text-center mt-8">
          <a
            href="/vehicles"
            onClick={(e) => {
              e.preventDefault();
              navigate("/vehicles");
            }}
            className="btn-maroon inline-block px-7 py-3 rounded-full font-bold text-base"
          >
            {t.hero.viewAllBtn}
          </a>
        </div>
      </section>

      <KolamDivider />

      {/* Quick Sell + About Highlights */}
      <section className="max-w-7xl mx-auto px-4 py-8 w-full grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card-vk p-6 md:p-8 flex flex-col justify-between bg-white">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-[#FFF8EC] text-[#7B1E1E] text-xs font-bold mb-3">
              Free Valuation
            </span>
            <h2 className="text-2xl font-extrabold text-[#7B1E1E]">{t.hero.sellBannerTitle}</h2>
            <p className="mt-2 text-[#222222]/85">{t.hero.sellBannerDesc}</p>
          </div>
          <div className="mt-6">
            <a
              href="/sell"
              onClick={(e) => {
                e.preventDefault();
                navigate("/sell");
              }}
              className="btn-maroon inline-block px-6 py-3 rounded-xl font-bold"
            >
              {t.hero.sellBtn}
            </a>
          </div>
        </div>

        <div className="card-vk p-6 md:p-8 flex flex-col justify-between bg-white">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-[#F2A900]/25 text-[#7B1E1E] text-xs font-bold mb-3">
              Since 2016 • Vignesh Kumar
            </span>
            <h2 className="text-2xl font-extrabold text-[#7B1E1E]">{t.about.titleEn}</h2>
            <p className="mt-2 text-[#222222]/85">{t.about.mission}</p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="/about"
              onClick={(e) => {
                e.preventDefault();
                navigate("/about");
              }}
              className="btn-maroon inline-block px-6 py-3 rounded-xl font-bold"
            >
              {t.nav.about}
            </a>
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                navigate("/contact");
              }}
              className="px-6 py-3 rounded-xl border-2 border-[#7B1E1E] text-[#7B1E1E] font-bold hover:bg-[#F2A900] hover:border-[#F2A900] hover:text-[#222222] transition"
            >
              {t.nav.contact}
            </a>
          </div>
        </div>
      </section>

      <KolamDivider />

      {/* Testimonials Carousel */}
      <section className="max-w-4xl mx-auto px-4 py-8 w-full">
        <SectionHeading ta={t.testimonials.titleTa} en={t.testimonials.titleEn} />
        {testimonials.length > 0 && (
          <div className="card-vk p-6 md:p-10 text-center">
            <div className="text-[#F2A900] text-xl mb-3" aria-label="5 out of 5 stars">★★★★★</div>
            <p className="text-lg md:text-xl font-medium text-[#222222] leading-relaxed">
              “{lang === "ta" ? testimonials[carouselIdx].quote_ta : testimonials[carouselIdx].quote_en}”
            </p>
            <p className="text-sm text-[#222222]/70 mt-2">
              “{lang === "ta" ? testimonials[carouselIdx].quote_en : testimonials[carouselIdx].quote_ta}”
            </p>
            <div className="mt-5 font-bold text-[#7B1E1E]">
              {testimonials[carouselIdx].name} — {testimonials[carouselIdx].city}
            </div>
            <div className="text-xs text-[#222222]/70">{testimonials[carouselIdx].vehicle}</div>

            <div className="flex items-center justify-center gap-4 mt-6">
              <button
                type="button"
                onClick={() => setCarouselIdx((i) => (i - 1 + testimonials.length) % testimonials.length)}
                className="btn-maroon px-4 py-2 rounded-full font-bold text-sm"
              >
                ← Prev
              </button>
              <div className="flex gap-2">
                {testimonials.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setCarouselIdx(i)}
                    aria-label={`Review ${i + 1}`}
                    className={`w-3 h-3 rounded-full ${i === carouselIdx ? "bg-[#7B1E1E]" : "bg-[#F2A900]/50"}`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => setCarouselIdx((i) => (i + 1) % testimonials.length)}
                className="btn-maroon px-4 py-2 rounded-full font-bold text-sm"
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </section>
    </>
  );
}

function VehiclesPage({ t, initialFilters }) {
  const [vehicles, setVehicles] = useState([]);
  const [allBrands, setAllBrands] = useState(DEFAULT_BRANDS);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [activeType, setActiveType] = useState(initialFilters?.type || "All");
  const [brandFilter, setBrandFilter] = useState(initialFilters?.brand || "All");
  const [maxPrice, setMaxPrice] = useState(initialFilters?.maxPrice || "");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    if (initialFilters) {
      setActiveType(initialFilters.type || "All");
      setBrandFilter(initialFilters.brand || "All");
      setMaxPrice(initialFilters.maxPrice || "");
    }
  }, [initialFilters]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (activeType && activeType !== "All") params.set("type", activeType);
    if (brandFilter && brandFilter !== "All") params.set("brand", brandFilter);
    if (maxPrice) params.set("max_price", maxPrice);
    if (searchTerm.trim()) params.set("search", searchTerm.trim());
    if (sortBy) params.set("sort", sortBy);

    setLoading(true);
    setLoadError(false);
    fetch(apiUrl(`/api/vehicles?${params.toString()}`))
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        const list = d.vehicles || [];
        setVehicles(list);
        setAllBrands((prev) => {
          const merged = new Set([...prev, ...list.map((v) => v.brand).filter(Boolean)]);
          return Array.from(merged);
        });
      })
      .catch(() => {
        setVehicles([]);
        setLoadError(true);
      })
      .finally(() => setLoading(false));
  }, [activeType, brandFilter, maxPrice, searchTerm, sortBy]);

  const clearFilters = () => {
    setActiveType("All");
    setBrandFilter("All");
    setMaxPrice("");
    setSearchTerm("");
    setSortBy("newest");
  };

  return (
    <section className="max-w-7xl mx-auto px-4 py-10 w-full">
      <SectionHeading ta={t.vehicles.titleTa} en={t.vehicles.titleEn} as="h1" />

      <div className="flex flex-wrap justify-center gap-2 mb-6" role="tablist" aria-label="Vehicle categories">
        {t.vehicles.tabs.map((tab) => {
          const active = activeType === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveType(tab.key)}
              className={`px-4 py-2 rounded-full font-semibold text-sm md:text-base transition ${active
                ? "bg-[#7B1E1E] text-white shadow"
                : "bg-white text-[#222222] border border-[#7B1E1E]/20 hover:bg-[#F2A900] hover:text-[#222222]"
                }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="card-vk p-4 mb-8 grid grid-cols-1 md:grid-cols-4 gap-3">
        <input
          type="text"
          aria-label="Search vehicles"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder={t.vehicles.searchPlaceholder}
          className="px-4 py-2.5 rounded-xl border border-[#7B1E1E]/20 focus:outline-none focus:border-[#7B1E1E]"
        />
        <select
          aria-label="Filter by brand"
          value={brandFilter}
          onChange={(e) => setBrandFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-[#7B1E1E]/20 focus:outline-none focus:border-[#7B1E1E]"
        >
          <option value="All">{t.hero.allBrands}</option>
          {allBrands.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by maximum budget"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-[#7B1E1E]/20 focus:outline-none focus:border-[#7B1E1E]"
        >
          <option value="">{t.vehicles.budgetFilter}: {t.hero.anyBudget}</option>
          <option value="100000">≤ ₹1,00,000</option>
          <option value="200000">≤ ₹2,00,000</option>
          <option value="500000">≤ ₹5,00,000</option>
          <option value="1000000">≤ ₹10,00,000</option>
          <option value="2000000">≤ ₹20,00,000</option>
        </select>
        <select
          aria-label="Sort vehicles"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-[#7B1E1E]/20 focus:outline-none focus:border-[#7B1E1E]"
        >
          <option value="newest">{t.vehicles.sortNewest}</option>
          <option value="price_asc">{t.vehicles.sortPrice}</option>
          <option value="km_asc">{t.vehicles.sortKm}</option>
        </select>
      </div>

      {loading ? (
        <div className="text-center py-12 font-semibold text-[#7B1E1E]">Loading vehicles...</div>
      ) : loadError ? (
        <div className="card-vk p-8 text-center text-[#7B1E1E] font-semibold">{t.vehicles.loadError}</div>
      ) : vehicles.length === 0 ? (
        <div className="card-vk p-10 text-center space-y-4">
          <p className="text-[#7B1E1E] font-semibold">{t.vehicles.empty}</p>
          <button type="button" onClick={clearFilters} className="btn-maroon px-6 py-2.5 rounded-full font-bold text-sm">
            {t.vehicles.clearFilters}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {vehicles.map((v) => (
            <VehicleCard key={v.id} v={v} t={t} />
          ))}
        </div>
      )}
    </section>
  );
}

function SellPage({ t }) {
  const [sellForm, setSellForm] = useState({
    name: "",
    phone: "",
    vehicle_type: "Bike",
    brand_model: "",
    year: "2021",
    km: "",
    expected_price: "",
    photo: "",
  });
  const [sellError, setSellError] = useState("");
  const [sellLoading, setSellLoading] = useState(false);
  const [sellSuccessModal, setSellSuccessModal] = useState(false);

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1500000) {
      setSellError("Image size must be under 1.5 MB.");
      return;
    }
    setSellError("");
    const reader = new FileReader();
    reader.onload = () => setSellForm((prev) => ({ ...prev, photo: String(reader.result || "") }));
    reader.readAsDataURL(file);
  };

  const handleSellSubmit = async (e) => {
    e.preventDefault();
    setSellError("");
    const digits = sellForm.phone.replace(/\D/g, "");
    if (sellForm.name.trim().length < 2) return setSellError("Please enter your name (min 2 characters).");
    if (digits.length < 10) return setSellError("Please enter a valid 10-digit phone number.");
    if (sellForm.brand_model.trim().length < 2) return setSellError("Please enter brand & model.");
    if (sellForm.km === "" || Number(sellForm.km) < 0) return setSellError("Enter valid kilometers.");
    if (!sellForm.expected_price || Number(sellForm.expected_price) <= 0)
      return setSellError("Enter a valid expected price in ₹.");

    setSellLoading(true);
    try {
      const res = await fetch(apiUrl("/api/sell-requests"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: sellForm.name.trim(),
          phone: sellForm.phone.trim(),
          vehicle_type: sellForm.vehicle_type,
          brand_model: sellForm.brand_model.trim(),
          year: Number(sellForm.year),
          km: Number(sellForm.km),
          expected_price: Number(sellForm.expected_price),
          photo: sellForm.photo.trim(),
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail?.[0]?.msg || err.detail || "Could not submit request");
      }
      setSellForm({
        name: "",
        phone: "",
        vehicle_type: "Bike",
        brand_model: "",
        year: "2021",
        km: "",
        expected_price: "",
        photo: "",
      });
      setSellSuccessModal(true);
    } catch (err) {
      setSellError(err.message);
    } finally {
      setSellLoading(false);
    }
  };

  return (
    <section className="max-w-5xl mx-auto px-4 py-10 w-full space-y-10">
      <div>
        <SectionHeading ta={t.sell.titleTa} en={t.sell.titleEn} as="h1" />
        <div className="card-vk p-6 md:p-8">
          <p className="text-center text-[#222222]/80 mb-6">{t.sell.subtitle}</p>
          {sellError && (
            <div role="alert" className="mb-4 p-3 rounded-xl bg-[#7B1E1E]/10 text-[#7B1E1E] font-semibold text-sm">
              {sellError}
            </div>
          )}
          <form onSubmit={handleSellSubmit} noValidate className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="sell-name" className="block text-sm font-semibold mb-1">{t.sell.name} *</label>
              <input
                id="sell-name"
                type="text"
                required
                value={sellForm.name}
                onChange={(e) => setSellForm({ ...sellForm, name: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-[#7B1E1E]/25 focus:outline-none focus:border-[#7B1E1E]"
              />
            </div>
            <div>
              <label htmlFor="sell-phone" className="block text-sm font-semibold mb-1">{t.sell.phone} *</label>
              <input
                id="sell-phone"
                type="tel"
                required
                value={sellForm.phone}
                onChange={(e) => setSellForm({ ...sellForm, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="w-full px-4 py-2.5 rounded-xl border border-[#7B1E1E]/25 focus:outline-none focus:border-[#7B1E1E]"
              />
            </div>
            <div>
              <label htmlFor="sell-type" className="block text-sm font-semibold mb-1">{t.sell.vehicleType} *</label>
              <select
                id="sell-type"
                value={sellForm.vehicle_type}
                onChange={(e) => setSellForm({ ...sellForm, vehicle_type: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-[#7B1E1E]/25 focus:outline-none focus:border-[#7B1E1E]"
              >
                <option value="Bike">Bike</option>
                <option value="Scooter">Scooter</option>
                <option value="Car">Car</option>
                <option value="Commercial">Commercial</option>
              </select>
            </div>
            <div>
              <label htmlFor="sell-model" className="block text-sm font-semibold mb-1">{t.sell.brandModel} *</label>
              <input
                id="sell-model"
                type="text"
                required
                value={sellForm.brand_model}
                onChange={(e) => setSellForm({ ...sellForm, brand_model: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-[#7B1E1E]/25 focus:outline-none focus:border-[#7B1E1E]"
              />
            </div>
            <div>
              <label htmlFor="sell-year" className="block text-sm font-semibold mb-1">{t.sell.year} *</label>
              <input
                id="sell-year"
                type="number"
                required
                min="1985"
                max="2027"
                value={sellForm.year}
                onChange={(e) => setSellForm({ ...sellForm, year: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-[#7B1E1E]/25 focus:outline-none focus:border-[#7B1E1E]"
              />
            </div>
            <div>
              <label htmlFor="sell-km" className="block text-sm font-semibold mb-1">{t.sell.km} *</label>
              <input
                id="sell-km"
                type="number"
                required
                min="0"
                value={sellForm.km}
                onChange={(e) => setSellForm({ ...sellForm, km: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-[#7B1E1E]/25 focus:outline-none focus:border-[#7B1E1E]"
              />
            </div>
            <div>
              <label htmlFor="sell-price" className="block text-sm font-semibold mb-1">{t.sell.expectedPrice} *</label>
              <input
                id="sell-price"
                type="number"
                required
                min="1000"
                value={sellForm.expected_price}
                onChange={(e) => setSellForm({ ...sellForm, expected_price: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-[#7B1E1E]/25 focus:outline-none focus:border-[#7B1E1E]"
              />
            </div>
            <div>
              <label htmlFor="sell-photo" className="block text-sm font-semibold mb-1">{t.sell.photoUrl}</label>
              <input
                id="sell-photo"
                type="text"
                value={sellForm.photo.startsWith("data:") ? "Uploaded image attached" : sellForm.photo}
                onChange={(e) => setSellForm({ ...sellForm, photo: e.target.value })}
                placeholder="https://..."
                className="w-full px-4 py-2.5 rounded-xl border border-[#7B1E1E]/25 focus:outline-none focus:border-[#7B1E1E]"
              />
              <label className="inline-block mt-2 text-xs font-semibold text-[#7B1E1E] cursor-pointer underline">
                {t.sell.photoUpload}
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              </label>
              {sellForm.photo && (
                <div className="mt-2 flex items-center gap-3">
                  <img
                    src={sellForm.photo}
                    alt="Vehicle preview"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = MAROON_FALLBACK_SVG;
                    }}
                    className="w-20 h-14 object-cover rounded-lg border border-[#7B1E1E]/20"
                  />
                  <button
                    type="button"
                    onClick={() => setSellForm((prev) => ({ ...prev, photo: "" }))}
                    className="text-xs font-semibold text-[#7B1E1E] underline"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>

            <div className="md:col-span-2 mt-2">
              <button type="submit" disabled={sellLoading} className="btn-maroon w-full py-3.5 rounded-xl font-bold text-lg">
                {sellLoading ? t.sell.submitting : t.sell.submit}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* 3-Step Guide */}
      <div className="card-vk p-6 md:p-8">
        <h2 className="text-xl font-extrabold text-[#7B1E1E] text-center mb-6">{t.sell.stepsTitle}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {t.sell.steps.map((s) => (
            <div key={s.num} className="bg-[#FFF8EC] rounded-[16px] p-5 border border-[#F2A900]/40 text-center">
              <div className="w-10 h-10 mx-auto rounded-full bg-[#7B1E1E] text-white font-bold flex items-center justify-center mb-3">
                {s.num}
              </div>
              <h3 className="font-bold text-[#222222]">{s.title}</h3>
              <p className="text-sm text-[#222222]/80 mt-1">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {sellSuccessModal && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="card-vk max-w-md w-full p-6 text-center">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#F2A900] text-[#222222] flex items-center justify-center text-2xl font-bold mb-3">
              ✓
            </div>
            <h3 className="text-xl font-bold text-[#7B1E1E]">{t.sell.thanksTitle}</h3>
            <p className="mt-2 text-[#222222]/85">{t.sell.thanksBody}</p>
            <button type="button" onClick={() => setSellSuccessModal(false)} className="btn-maroon mt-5 px-8 py-2.5 rounded-full font-bold">
              {t.sell.close}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

function AboutServicesPage({ t, lang, navigate }) {
  const [aboutData, setAboutData] = useState(null);
  const [serviceItems, setServiceItems] = useState(null);

  useEffect(() => {
    fetch(apiUrl("/api/about"))
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => d.about && setAboutData(d.about))
      .catch(() => { });
    fetch(apiUrl("/api/services"))
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => Array.isArray(d.services) && setServiceItems(d.services))
      .catch(() => { });
  }, []);

  const storyText = aboutData ? (lang === "ta" ? aboutData.storyTa : aboutData.storyEn) : t.about.story;
  const missionText = aboutData ? (lang === "ta" ? aboutData.missionTa : aboutData.missionEn) : t.about.mission;
  const counters = aboutData?.counters || t.about.counters;
  const servicesList = serviceItems
    ? serviceItems.map((item) => ({
      icon: item.icon,
      title: lang === "ta" ? item.title_ta : item.title_en,
      sub: lang === "ta" ? item.sub_ta : item.sub_en,
      desc: lang === "ta" ? item.desc_ta : item.desc_en,
    }))
    : t.services.items;

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 w-full space-y-12">
      <section>
        <SectionHeading ta={t.about.titleTa} en={t.about.titleEn} as="h1" />
        <div className="card-vk p-6 md:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="overflow-hidden rounded-[16px] h-64 md:h-80 bg-[#7B1E1E]">
              <img
                src={ABOUT_IMAGE_URL}
                alt="VK CONSULTANCY inspected vehicles"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = MAROON_FALLBACK_SVG;
                }}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <p className="text-lg leading-relaxed text-[#222222]">{storyText}</p>
              <p className="mt-4 font-semibold text-[#7B1E1E]">{missionText}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href="/vehicles"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate("/vehicles");
                  }}
                  className="btn-maroon px-6 py-3 rounded-xl font-bold"
                >
                  {t.hero.buyBtn}
                </a>
                <a
                  href="/contact"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate("/contact");
                  }}
                  className="px-6 py-3 rounded-xl bg-[#F2A900] text-[#222222] font-bold hover:bg-[#7B1E1E] hover:text-white transition"
                >
                  {t.nav.contact}
                </a>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-10">
            {counters.map((c, idx) => (
              <div key={idx} className="bg-[#FFF8EC] rounded-[16px] p-5 text-center border border-[#F2A900]/40">
                <AnimatedCounter target={c.value} suffix={c.suffix} />
                <p className="font-bold text-[#222222] mt-2 text-sm md:text-base">{c.labelTa}</p>
                <p className="text-xs md:text-sm text-[#7B1E1E] font-medium">{c.labelEn}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <KolamDivider />

      <section>
        <SectionHeading ta={t.services.titleTa} en={t.services.titleEn} />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {servicesList.map((item, idx) => (
            <div key={idx} className="card-vk p-6 flex flex-col items-center text-center">
              <div className="w-14 h-14 rounded-2xl bg-[#FFF8EC] border border-[#F2A900]/50 flex items-center justify-center mb-4">
                <ServiceIcon name={item.icon} />
              </div>
              <h3 className="font-bold text-lg text-[#222222]">{item.title}</h3>
              <p className="text-sm text-[#7B1E1E] font-medium mt-1">{item.sub}</p>
              <p className="text-sm text-[#222222]/75 mt-2">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function FaqPage({ t, navigate }) {
  const [faqs, setFaqs] = useState([]);
  const [openFaq, setOpenFaq] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(apiUrl("/api/faqs"))
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => setFaqs(d.faqs || []))
      .catch(() => setFaqs([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="max-w-4xl mx-auto px-4 py-10 w-full">
      <SectionHeading ta={t.faq.titleTa} en={t.faq.titleEn} as="h1" />
      {loading ? (
        <div className="text-center py-10 font-semibold text-[#7B1E1E]">Loading FAQs...</div>
      ) : (
        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.id || idx} className="card-vk overflow-hidden">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-bold text-[#222222]"
                >
                  <div>
                    <div className="text-[#7B1E1E]">{faq.question_ta}</div>
                    <div className="text-sm font-medium text-[#222222]/75">{faq.question_en}</div>
                  </div>
                  <span className="text-2xl text-[#7B1E1E] shrink-0">{isOpen ? "−" : "+"}</span>
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 pt-1 border-t border-[#FFF8EC] text-[#222222]/90 space-y-1">
                    <p>{faq.answer_ta}</p>
                    <p className="text-sm text-[#222222]/75">{faq.answer_en}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="card-vk p-6 mt-8 text-center">
        <p className="font-semibold text-[#222222]">{t.faq.stillQuestions}</p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <a
            href="/contact"
            onClick={(e) => {
              e.preventDefault();
              navigate("/contact");
            }}
            className="btn-maroon px-6 py-2.5 rounded-full font-bold text-sm"
          >
            {t.nav.contact}
          </a>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-2.5 rounded-full bg-[#F2A900] text-[#222222] font-bold text-sm hover:bg-[#7B1E1E] hover:text-white transition"
          >
            💬 WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}

function ContactPage({ t }) {
  const [contactForm, setContactForm] = useState({ name: "", phone: "", email: "", message: "" });
  const [contactError, setContactError] = useState("");
  const [contactSuccess, setContactSuccess] = useState(false);
  const [contactLoading, setContactLoading] = useState(false);

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setContactError("");
    setContactSuccess(false);
    const digits = contactForm.phone.replace(/\D/g, "");
    if (contactForm.name.trim().length < 2) return setContactError("Please enter your name (min 2 characters).");
    if (digits.length < 10) return setContactError("Please enter a valid 10-digit phone number.");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(contactForm.email.trim()))
      return setContactError("Please enter a valid email address.");
    if (contactForm.message.trim().length < 5) return setContactError("Please enter a message (min 5 characters).");

    setContactLoading(true);
    try {
      const res = await fetch(apiUrl("/api/contact"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: contactForm.name.trim(),
          phone: contactForm.phone.trim(),
          email: contactForm.email.trim(),
          message: contactForm.message.trim(),
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail?.[0]?.msg || err.detail || "Could not send message");
      }
      setContactForm({ name: "", phone: "", email: "", message: "" });
      setContactSuccess(true);
    } catch (err) {
      setContactError(err.message);
    } finally {
      setContactLoading(false);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 py-10 w-full">
      <SectionHeading ta={t.contact.titleTa} en={t.contact.titleEn} as="h1" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="card-vk p-6 md:p-8">
          {contactError && (
            <div role="alert" className="mb-4 p-3 rounded-xl bg-[#7B1E1E]/10 text-[#7B1E1E] font-semibold text-sm">
              {contactError}
            </div>
          )}
          {contactSuccess && (
            <div role="status" className="mb-4 p-3 rounded-xl bg-[#F2A900]/25 text-[#222222] font-semibold text-sm">
              {t.contact.success}
            </div>
          )}
          <form onSubmit={handleContactSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="contact-name" className="block text-sm font-semibold mb-1">{t.contact.name} *</label>
              <input
                id="contact-name"
                type="text"
                required
                value={contactForm.name}
                onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-[#7B1E1E]/25 focus:outline-none focus:border-[#7B1E1E]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact-phone" className="block text-sm font-semibold mb-1">{t.contact.phone} *</label>
                <input
                  id="contact-phone"
                  type="tel"
                  required
                  value={contactForm.phone}
                  onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#7B1E1E]/25 focus:outline-none focus:border-[#7B1E1E]"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="block text-sm font-semibold mb-1">{t.contact.email} *</label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#7B1E1E]/25 focus:outline-none focus:border-[#7B1E1E]"
                />
              </div>
            </div>
            <div>
              <label htmlFor="contact-message" className="block text-sm font-semibold mb-1">{t.contact.message} *</label>
              <textarea
                id="contact-message"
                rows="4"
                required
                value={contactForm.message}
                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-[#7B1E1E]/25 focus:outline-none focus:border-[#7B1E1E]"
              />
            </div>
            <button type="submit" disabled={contactLoading} className="btn-maroon w-full py-3.5 rounded-xl font-bold text-lg">
              {contactLoading ? t.contact.submitting : t.contact.submit}
            </button>
          </form>
        </div>

        <div className="space-y-5">
          <div className="card-vk p-6 space-y-3">
            <h2 className="text-xl font-bold text-[#7B1E1E]">VK CONSULTANCY</h2>
            <p><strong>{t.contact.founderLabel}:</strong> Vignesh Kumar</p>
            <p>
              <strong>Phone / WhatsApp:</strong>{" "}
              <a href={PHONE_TEL} className="text-[#7B1E1E] font-semibold underline">{PHONE_DISPLAY}</a>
            </p>
            <p>
              <strong>Email:</strong>{" "}
              <a href={`mailto:${EMAIL_ADDRESS}`} className="text-[#7B1E1E] font-semibold underline">{EMAIL_ADDRESS}</a>
            </p>
            <p><strong>{t.contact.addressLabel}:</strong> Tamil Nadu, India</p>
            <p><strong>{t.contact.hoursLabel}:</strong> Mon-Sat 9:00 AM - 7:00 PM</p>
            <div className="pt-2 flex flex-wrap gap-3">
              <a href={PHONE_TEL} className="btn-maroon px-5 py-2.5 rounded-full font-bold text-sm">
                📞 {t.nav.callNow}
              </a>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 rounded-full bg-[#F2A900] text-[#222222] font-bold text-sm hover:bg-[#7B1E1E] hover:text-white transition"
              >
                💬 WhatsApp
              </a>
            </div>
          </div>

          <div className="card-vk overflow-hidden h-64">
            <iframe
              title="VK CONSULTANCY Tamil Nadu Map"
              src="https://maps.google.com/maps?q=Tamil%20Nadu,%20India&t=&z=7&ie=UTF8&iwloc=&output=embed"
              className="w-full h-full border-0"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function PublicLayout({ route, navigate }) {
  const [lang, setLang] = useState("ta");
  const t = TEXT[lang];
  const [menuOpen, setMenuOpen] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [vehicleFilters, setVehicleFilters] = useState({ type: "All", brand: "All", maxPrice: "" });

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 360);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const titles = {
      "/": "VK CONSULTANCY - Buy and Sell Second Hand Bikes and Cars in Tamil Nadu",
      "/vehicles": "Buy Vehicles | VK CONSULTANCY Tamil Nadu",
      "/sell": "Sell Your Vehicle | VK CONSULTANCY Tamil Nadu",
      "/about": "About & Services | VK CONSULTANCY Tamil Nadu",
      "/faq": "FAQ | VK CONSULTANCY Tamil Nadu",
      "/contact": "Contact Us | VK CONSULTANCY Tamil Nadu",
    };
    document.title = titles[route] || titles["/"];
  }, [route]);

  const navItems = [
    { path: "/", label: t.nav.home },
    { path: "/vehicles", label: t.nav.buy },
    { path: "/sell", label: t.nav.sell },
    { path: "/about", label: t.nav.about },
    { path: "/faq", label: t.nav.faq },
    { path: "/contact", label: t.nav.contact },
  ];

  const handleNavClick = (e, path) => {
    e.preventDefault();
    setMenuOpen(false);
    navigate(path);
  };

  const renderPage = () => {
    switch (route) {
      case "/":
        return <HomePage t={t} lang={lang} navigate={navigate} onQuickSearch={setVehicleFilters} />;
      case "/vehicles":
        return <VehiclesPage t={t} initialFilters={vehicleFilters} />;
      case "/sell":
        return <SellPage t={t} />;
      case "/about":
        return <AboutServicesPage t={t} lang={lang} navigate={navigate} />;
      case "/faq":
        return <FaqPage t={t} navigate={navigate} />;
      case "/contact":
        return <ContactPage t={t} />;
      default:
        return (
          <section className="max-w-xl mx-auto px-4 py-16 text-center">
            <div className="card-vk p-8">
              <h1 className="text-2xl font-extrabold text-[#7B1E1E]">Page Not Found</h1>
              <p className="mt-2 text-[#222222]/80">The page you requested does not exist.</p>
              <a
                href="/"
                onClick={(e) => handleNavClick(e, "/")}
                className="btn-maroon inline-block mt-5 px-6 py-2.5 rounded-full font-bold"
              >
                {t.nav.home}
              </a>
            </div>
          </section>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col pb-20 md:pb-0">
      <header className="sticky top-0 z-40 bg-[#7B1E1E] text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <a
            href="/"
            onClick={(e) => handleNavClick(e, "/")}
            className="text-xl md:text-2xl font-extrabold tracking-tight flex items-center gap-2 shrink-0"
          >
            <span className="inline-block w-3 h-3 rounded-full bg-[#F2A900]" />
            <span>VK CONSULTANCY</span>
          </a>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-5 text-[15px] font-medium">
            {navItems.map((item) => {
              const isActive = route === item.path;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  aria-current={isActive ? "page" : undefined}
                  onClick={(e) => handleNavClick(e, item.path)}
                  className={`py-1 border-b-2 transition ${isActive
                    ? "text-[#F2A900] border-[#F2A900] font-bold"
                    : "border-transparent hover:text-[#F2A900]"
                    }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setLang((l) => (l === "ta" ? "en" : "ta"))}
              className="px-3 py-1.5 rounded-full border border-[#F2A900]/70 text-sm font-semibold hover:bg-[#F2A900] hover:text-[#222222] transition"
              aria-label="Toggle language between Tamil and English"
            >
              <span className={lang === "ta" ? "text-[#F2A900] font-bold" : ""}>தமிழ்</span>
              <span className="mx-1.5 opacity-60">|</span>
              <span className={lang === "en" ? "text-[#F2A900] font-bold" : ""}>English</span>
            </button>

            <a
              href={PHONE_TEL}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F2A900] text-[#222222] font-bold text-sm hover:bg-white transition"
            >
              <span>📞</span>
              <span>{t.nav.callNow}</span>
            </a>

            <button
              type="button"
              className="lg:hidden p-2 rounded-lg border border-white/30"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d={menuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
              </svg>
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav
            id="mobile-nav-drawer"
            aria-label="Mobile navigation"
            className="lg:hidden bg-[#7B1E1E] border-t border-white/15 px-4 py-3 flex flex-col gap-1.5 text-base font-medium"
          >
            {navItems.map((item) => {
              const isActive = route === item.path;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  aria-current={isActive ? "page" : undefined}
                  onClick={(e) => handleNavClick(e, item.path)}
                  className={`px-3 py-2 rounded-lg transition ${isActive ? "bg-[#F2A900] text-[#222222] font-bold" : "hover:bg-white/10"
                    }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
        )}
      </header>

      <main className="flex-1">{renderPage()}</main>

      <footer className="bg-[#7B1E1E] text-[#FFF8EC] mt-10">
        <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h3 className="text-xl font-extrabold text-[#F2A900]">VK CONSULTANCY</h3>
            <p className="mt-2 text-sm opacity-90">Founder: Vignesh Kumar</p>
            <p className="text-sm opacity-90">Tamil Nadu, India</p>
            <div className="mt-3 flex flex-wrap gap-3 text-xs">
              {navItems.map((item) => (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => handleNavClick(e, item.path)}
                  className="underline hover:text-[#F2A900]"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>
          <div>
            <h3 className="font-bold text-[#F2A900] mb-2">Contact</h3>
            <p className="text-sm">Phone / WhatsApp: <a href={PHONE_TEL} className="underline">{PHONE_DISPLAY}</a></p>
            <p className="text-sm">Email: <a href={`mailto:${EMAIL_ADDRESS}`} className="underline">{EMAIL_ADDRESS}</a></p>
          </div>
          <div>
            <h3 className="font-bold text-[#F2A900] mb-2">Working Hours</h3>
            <p className="text-sm">Mon-Sat 9:00 AM - 7:00 PM</p>
            <p className="text-xs opacity-75 mt-3">© {new Date().getFullYear()} VK CONSULTANCY. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Back to top"
          className="fixed bottom-[76px] left-4 md:bottom-24 md:left-auto md:right-6 z-40 w-11 h-11 rounded-full bg-[#7B1E1E] text-white shadow-lg font-bold border border-[#F2A900]/50 hover:bg-[#F2A900] hover:text-[#222222] transition"
        >
          ↑
        </button>
      )}

      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-[76px] right-4 md:bottom-6 md:right-6 z-40 px-3.5 py-2.5 md:px-4 md:py-3 rounded-full bg-[#F2A900] text-[#222222] font-extrabold text-sm md:text-base shadow-xl flex items-center gap-2 hover:bg-[#7B1E1E] hover:text-white transition"
      >
        <span>💬</span>
        <span>WhatsApp</span>
      </a>

      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#7B1E1E] border-t border-[#F2A900]/40 p-2.5 flex gap-2">
        <a
          href={PHONE_TEL}
          className="flex-1 py-2.5 rounded-xl bg-[#F2A900] text-[#222222] font-extrabold text-center text-sm"
        >
          📞 {t.nav.callNow}: {PHONE_DISPLAY}
        </a>
      </div>
    </div>
  );
}

function AdminPanel({ navigate }) {
  const [token, setToken] = useState(() => localStorage.getItem("vk_admin_token") || "");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [vehicles, setVehicles] = useState([]);
  const [sellRequests, setSellRequests] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  const emptyVehicle = {
    name: "",
    type: "Bike",
    brand: "",
    year: 2022,
    price: "",
    km: "",
    fuel: "Petrol",
    owner: "1st Owner",
    location: "Chennai, TN",
    image: "",
    verified: true,
    status: "available",
  };
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyVehicle);

  const authHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  });

  const loadAdminData = async (tok) => {
    const activeTok = tok || token;
    if (!activeTok) return;
    setErrorMsg("");
    try {
      const [vRes, sRes, cRes] = await Promise.all([
        fetch(apiUrl("/api/vehicles")),
        fetch(apiUrl("/api/admin/sell-requests"), { headers: { Authorization: `Bearer ${activeTok}` } }),
        fetch(apiUrl("/api/admin/contacts"), { headers: { Authorization: `Bearer ${activeTok}` } }),
      ]);
      if (sRes.status === 401 || cRes.status === 401) {
        localStorage.removeItem("vk_admin_token");
        setToken("");
        return;
      }
      if (!vRes.ok || !sRes.ok || !cRes.ok) throw new Error("Failed to fetch admin data");
      const [vData, sData, cData] = await Promise.all([vRes.json(), sRes.json(), cRes.json()]);
      setVehicles(vData.vehicles || []);
      setSellRequests(sData.sell_requests || []);
      setContacts(cData.contacts || []);
    } catch {
      setErrorMsg("Error loading admin data. Please try refreshing.");
    }
  };

  useEffect(() => {
    document.title = "Admin Panel | VK CONSULTANCY";
    if (token) loadAdminData(token);
  }, [token]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    try {
      const res = await fetch(apiUrl("/api/admin/login"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setLoginError(err.detail || "Invalid username or password");
        return;
      }
      const data = await res.json();
      localStorage.setItem("vk_admin_token", data.token);
      setToken(data.token);
    } catch {
      setLoginError("Unable to reach the server. Please try again.");
    }
  };

  const handleSaveVehicle = async (e) => {
    e.preventDefault();
    setStatusMsg("");
    setErrorMsg("");
    try {
      const payload = {
        ...form,
        year: Number(form.year),
        price: Number(form.price),
        km: Number(form.km),
      };
      const url = apiUrl(editingId ? `/api/admin/vehicles/${editingId}` : "/api/admin/vehicles");
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, { method, headers: authHeaders(), body: JSON.stringify(payload) });
      if (!res.ok) {
        setErrorMsg("Validation failed. Check all fields.");
        return;
      }
      setForm(emptyVehicle);
      setEditingId(null);
      setStatusMsg(editingId ? "Vehicle updated." : "Vehicle added.");
      loadAdminData();
    } catch {
      setErrorMsg("Network error while saving vehicle.");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setErrorMsg("");
    setStatusMsg("");
    try {
      const res = await fetch(apiUrl(`/api/admin/vehicles/${deleteTarget.id}`), {
        method: "DELETE",
        headers: authHeaders(),
      });
      if (!res.ok) throw new Error();
      setStatusMsg(`Deleted "${deleteTarget.name}".`);
      setDeleteTarget(null);
      loadAdminData();
    } catch {
      setErrorMsg("Could not delete vehicle.");
      setDeleteTarget(null);
    }
  };

  const handleToggleSold = async (v) => {
    setErrorMsg("");
    const nextStatus = v.status === "sold" ? "available" : "sold";
    try {
      const res = await fetch(apiUrl(`/api/admin/vehicles/${v.id}/sold`), {
        method: "PATCH",
        headers: authHeaders(),
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error();
      loadAdminData();
    } catch {
      setErrorMsg("Could not update vehicle status.");
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-[#FFF8EC]">
        <div className="card-vk max-w-md w-full p-8">
          <h1 className="text-2xl font-extrabold text-[#7B1E1E] text-center">VK CONSULTANCY Admin</h1>
          <p className="text-sm text-center text-[#222222]/75 mt-1">Owner Login</p>
          {loginError && (
            <div role="alert" className="mt-4 p-3 rounded-xl bg-[#7B1E1E]/10 text-[#7B1E1E] text-sm font-semibold">
              {loginError}
            </div>
          )}
          <form onSubmit={handleLogin} className="space-y-4 mt-6">
            <div>
              <label htmlFor="admin-user" className="block text-sm font-semibold mb-1">Username</label>
              <input
                id="admin-user"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#7B1E1E]/25"
              />
            </div>
            <div>
              <label htmlFor="admin-pass" className="block text-sm font-semibold mb-1">Password</label>
              <input
                id="admin-pass"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#7B1E1E]/25"
              />
            </div>
            <button type="submit" className="btn-maroon w-full py-3 rounded-xl font-bold">
              Login
            </button>
          </form>
          <div className="text-center mt-4">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigate("/");
              }}
              className="text-sm text-[#7B1E1E] underline"
            >
              ← Back to Website
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFF8EC]">
      <header className="bg-[#7B1E1E] text-white px-6 py-4 flex items-center justify-between">
        <h1 className="text-xl font-extrabold">VK CONSULTANCY — Admin Panel</h1>
        <div className="flex items-center gap-4">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate("/");
            }}
            className="text-sm text-[#F2A900] underline"
          >
            View Site
          </a>
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem("vk_admin_token");
              setToken("");
            }}
            className="px-4 py-1.5 rounded-full bg-[#F2A900] text-[#222222] font-bold text-sm"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 space-y-10">
        {errorMsg && (
          <div role="alert" className="p-4 rounded-xl bg-[#7B1E1E]/10 text-[#7B1E1E] font-semibold">
            {errorMsg}
          </div>
        )}

        <section className="card-vk p-6">
          <h2 className="text-xl font-bold text-[#7B1E1E] mb-4">
            {editingId ? "Edit Vehicle" : "Add New Vehicle"}
          </h2>
          {statusMsg && <p className="mb-3 text-sm font-semibold text-[#7B1E1E]">{statusMsg}</p>}
          <form onSubmit={handleSaveVehicle} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              type="text"
              required
              aria-label="Vehicle Name"
              placeholder="Vehicle Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="px-3 py-2 rounded-xl border border-[#7B1E1E]/25"
            />
            <select
              aria-label="Vehicle Type"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="px-3 py-2 rounded-xl border border-[#7B1E1E]/25"
            >
              <option value="Bike">Bike</option>
              <option value="Scooter">Scooter</option>
              <option value="Car">Car</option>
              <option value="Commercial">Commercial</option>
            </select>
            <input
              type="text"
              required
              aria-label="Brand"
              placeholder="Brand"
              value={form.brand}
              onChange={(e) => setForm({ ...form, brand: e.target.value })}
              className="px-3 py-2 rounded-xl border border-[#7B1E1E]/25"
            />
            <input
              type="number"
              required
              aria-label="Year"
              placeholder="Year"
              value={form.year}
              onChange={(e) => setForm({ ...form, year: e.target.value })}
              className="px-3 py-2 rounded-xl border border-[#7B1E1E]/25"
            />
            <input
              type="number"
              required
              aria-label="Price in Rupees"
              placeholder="Price (₹)"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="px-3 py-2 rounded-xl border border-[#7B1E1E]/25"
            />
            <input
              type="number"
              required
              aria-label="Kilometers"
              placeholder="Kilometers"
              value={form.km}
              onChange={(e) => setForm({ ...form, km: e.target.value })}
              className="px-3 py-2 rounded-xl border border-[#7B1E1E]/25"
            />
            <input
              type="text"
              required
              aria-label="Fuel"
              placeholder="Fuel (Petrol/Diesel)"
              value={form.fuel}
              onChange={(e) => setForm({ ...form, fuel: e.target.value })}
              className="px-3 py-2 rounded-xl border border-[#7B1E1E]/25"
            />
            <input
              type="text"
              required
              aria-label="Owner"
              placeholder="Owner (e.g. 1st Owner)"
              value={form.owner}
              onChange={(e) => setForm({ ...form, owner: e.target.value })}
              className="px-3 py-2 rounded-xl border border-[#7B1E1E]/25"
            />
            <input
              type="text"
              required
              aria-label="Location"
              placeholder="Location (e.g. Chennai, TN)"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="px-3 py-2 rounded-xl border border-[#7B1E1E]/25"
            />
            <input
              type="text"
              aria-label="Image URL"
              placeholder="Image URL"
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
              className="px-3 py-2 rounded-xl border border-[#7B1E1E]/25 sm:col-span-2"
            />
            <div className="flex gap-2">
              <button type="submit" className="btn-maroon flex-1 py-2 rounded-xl font-bold">
                {editingId ? "Update" : "Add Vehicle"}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setForm(emptyVehicle);
                  }}
                  className="px-4 py-2 rounded-xl border border-[#7B1E1E] text-[#7B1E1E] font-bold"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="card-vk p-6 overflow-x-auto">
          <h2 className="text-xl font-bold text-[#7B1E1E] mb-4">Vehicles ({vehicles.length})</h2>
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#7B1E1E]/20 text-[#7B1E1E]">
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Type</th>
                <th className="py-2 pr-4">Year</th>
                <th className="py-2 pr-4">Price</th>
                <th className="py-2 pr-4">Km</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {vehicles.map((v) => (
                <tr key={v.id} className="border-b border-[#7B1E1E]/10">
                  <td className="py-2.5 pr-4 font-semibold">{v.name}</td>
                  <td className="py-2.5 pr-4">{v.type}</td>
                  <td className="py-2.5 pr-4">{v.year}</td>
                  <td className="py-2.5 pr-4 font-bold">{formatINR(v.price)}</td>
                  <td className="py-2.5 pr-4">{formatKm(v.km)}</td>
                  <td className="py-2.5 pr-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-bold ${v.status === "sold" ? "bg-[#7B1E1E] text-white" : "bg-[#F2A900] text-[#222222]"
                        }`}
                    >
                      {v.status}
                    </span>
                  </td>
                  <td className="py-2.5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(v.id);
                        setForm({ ...v });
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="px-3 py-1 rounded-lg bg-[#FFF8EC] border border-[#7B1E1E]/30 font-semibold"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleSold(v)}
                      className="px-3 py-1 rounded-lg bg-[#F2A900] text-[#222222] font-semibold"
                    >
                      {v.status === "sold" ? "Mark Available" : "Mark Sold"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(v)}
                      className="px-3 py-1 rounded-lg bg-[#7B1E1E] text-white font-semibold"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="card-vk p-6 overflow-x-auto">
          <h2 className="text-xl font-bold text-[#7B1E1E] mb-4">Sell Requests ({sellRequests.length})</h2>
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#7B1E1E]/20 text-[#7B1E1E]">
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Phone</th>
                <th className="py-2 pr-4">Vehicle</th>
                <th className="py-2 pr-4">Year / Km</th>
                <th className="py-2 pr-4">Expected Price</th>
              </tr>
            </thead>
            <tbody>
              {sellRequests.map((s) => (
                <tr key={s.id} className="border-b border-[#7B1E1E]/10">
                  <td className="py-2.5 pr-4 font-semibold">{s.name}</td>
                  <td className="py-2.5 pr-4">{s.phone}</td>
                  <td className="py-2.5 pr-4">{s.vehicle_type} — {s.brand_model}</td>
                  <td className="py-2.5 pr-4">{s.year} • {formatKm(s.km)}</td>
                  <td className="py-2.5 pr-4 font-bold">{formatINR(s.expected_price)}</td>
                </tr>
              ))}
              {sellRequests.length === 0 && (
                <tr><td colSpan="5" className="py-4 text-center opacity-70">No sell requests yet.</td></tr>
              )}
            </tbody>
          </table>
        </section>

        <section className="card-vk p-6 overflow-x-auto">
          <h2 className="text-xl font-bold text-[#7B1E1E] mb-4">Contact Messages ({contacts.length})</h2>
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#7B1E1E]/20 text-[#7B1E1E]">
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Phone</th>
                <th className="py-2 pr-4">Email</th>
                <th className="py-2 pr-4">Message</th>
              </tr>
            </thead>
            <tbody>
              {contacts.map((c) => (
                <tr key={c.id} className="border-b border-[#7B1E1E]/10">
                  <td className="py-2.5 pr-4 font-semibold">{c.name}</td>
                  <td className="py-2.5 pr-4">{c.phone}</td>
                  <td className="py-2.5 pr-4">{c.email}</td>
                  <td className="py-2.5 pr-4">{c.message}</td>
                </tr>
              ))}
              {contacts.length === 0 && (
                <tr><td colSpan="4" className="py-4 text-center opacity-70">No contact messages yet.</td></tr>
              )}
            </tbody>
          </table>
        </section>
      </main>

      {deleteTarget && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="card-vk max-w-md w-full p-6 text-center">
            <h3 className="text-xl font-bold text-[#7B1E1E]">Confirm Delete</h3>
            <p className="mt-2 text-[#222222]/85">
              Are you sure you want to delete <strong>{deleteTarget.name}</strong>? This action cannot be undone.
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-5 py-2 rounded-full border border-[#7B1E1E] text-[#7B1E1E] font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="px-6 py-2 rounded-full bg-[#7B1E1E] text-white font-bold hover:bg-[#F2A900] hover:text-[#222222] transition"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function App() {
  const [route, setRoute] = useState(() => normalizePath(window.location.pathname));

  useEffect(() => {
    const onPopState = () => setRoute(normalizePath(window.location.pathname));
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = (path) => {
    const normalized = normalizePath(path);
    if (normalizePath(window.location.pathname) !== normalized) {
      window.history.pushState({}, "", normalized);
    }
    setRoute(normalized);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return route === "/admin" ? (
    <AdminPanel navigate={navigate} />
  ) : (
    <PublicLayout route={route} navigate={navigate} />
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
