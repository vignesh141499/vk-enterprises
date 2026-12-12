const PHONE_RE = /^[+\d\s()-]{10,18}$/;
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const VEHICLE_TYPES = new Set(["Bike", "Car", "Scooter", "Commercial"]);
const VEHICLE_STATUSES = new Set(["available", "sold"]);

function sanitizeText(value, maxLen = 500) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, maxLen);
}

function isValidPhone(phone) {
  const digits = phone.replace(/\D/g, "");
  return PHONE_RE.test(phone) && digits.length >= 10 && digits.length <= 15;
}

function validationError(res, message) {
  return res.status(400).json({ ok: false, detail: message });
}

function validateContact(req, res, next) {
  const name = sanitizeText(req.body?.name, 100);
  const phone = sanitizeText(req.body?.phone, 20);
  const email = sanitizeText(req.body?.email, 120);
  const message = sanitizeText(req.body?.message, 2000);

  if (name.length < 2) return validationError(res, "Name must be at least 2 characters.");
  if (!isValidPhone(phone)) return validationError(res, "Enter a valid 10-digit mobile number.");
  if (!EMAIL_RE.test(email)) return validationError(res, "Enter a valid email address.");
  if (message.length < 5) return validationError(res, "Message must be at least 5 characters.");

  req.validatedBody = { name, phone, email, message };
  return next();
}

function validateSellRequest(req, res, next) {
  const name = sanitizeText(req.body?.name, 100);
  const phone = sanitizeText(req.body?.phone, 20);
  const vehicle_type = sanitizeText(req.body?.vehicle_type, 20);
  const brand_model = sanitizeText(req.body?.brand_model, 120);
  const year = Number(req.body?.year);
  const km = Number(req.body?.km);
  const expected_price = Number(req.body?.expected_price);
  const photo = typeof req.body?.photo === "string" ? req.body.photo.trim().slice(0, 2000000) : "";

  if (name.length < 2) return validationError(res, "Name must be at least 2 characters.");
  if (!isValidPhone(phone)) return validationError(res, "Enter a valid 10-digit mobile number.");
  if (!VEHICLE_TYPES.has(vehicle_type)) return validationError(res, "Invalid vehicle type.");
  if (brand_model.length < 2) return validationError(res, "Brand & model is required.");
  if (!Number.isInteger(year) || year < 1985 || year > 2027)
    return validationError(res, "Year must be between 1985 and 2027.");
  if (!Number.isFinite(km) || km < 0 || km > 999999)
    return validationError(res, "Enter valid kilometers driven.");
  if (!Number.isFinite(expected_price) || expected_price <= 0 || expected_price > 50000000)
    return validationError(res, "Enter a valid expected price in ₹.");

  req.validatedBody = {
    name,
    phone,
    vehicle_type,
    brand_model,
    year,
    km: Math.round(km),
    expected_price: Math.round(expected_price),
    photo,
  };
  return next();
}

function validateVehicle(req, res, next) {
  const name = sanitizeText(req.body?.name, 120);
  const type = sanitizeText(req.body?.type, 20);
  const brand = sanitizeText(req.body?.brand, 80);
  const year = Number(req.body?.year);
  const price = Number(req.body?.price);
  const km = Number(req.body?.km);
  const fuel = sanitizeText(req.body?.fuel, 40);
  const owner = sanitizeText(req.body?.owner || "1st Owner", 40) || "1st Owner";
  const location = sanitizeText(req.body?.location || "Tamil Nadu", 80) || "Tamil Nadu";
  const verified = req.body?.verified === undefined ? true : Boolean(req.body.verified);
  const status = req.body?.status ? sanitizeText(req.body.status, 20) : "available";
  const image = typeof req.body?.image === "string" ? req.body.image.trim().slice(0, 2000000) : "";

  if (name.length < 2) return validationError(res, "Vehicle name must be at least 2 characters.");
  if (!VEHICLE_TYPES.has(type)) return validationError(res, "Invalid vehicle type.");
  if (brand.length < 2) return validationError(res, "Brand must be at least 2 characters.");
  if (!Number.isInteger(year) || year < 1985 || year > 2027)
    return validationError(res, "Year must be between 1985 and 2027.");
  if (!Number.isFinite(price) || price <= 0 || price > 50000000)
    return validationError(res, "Enter a valid price.");
  if (!Number.isFinite(km) || km < 0 || km > 999999)
    return validationError(res, "Enter valid kilometers.");
  if (fuel.length < 2) return validationError(res, "Fuel type is required.");
  if (!VEHICLE_STATUSES.has(status)) return validationError(res, "Invalid vehicle status.");

  req.validatedBody = {
    name,
    type,
    brand,
    year,
    price: Math.round(price),
    km: Math.round(km),
    fuel,
    owner,
    location,
    verified,
    status,
    image,
  };
  return next();
}

function validateLogin(req, res, next) {
  const username = sanitizeText(req.body?.username, 100);
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (!username || !password) {
    return validationError(res, "Username and password are required.");
  }
  req.validatedBody = { username, password };
  return next();
}

module.exports = {
  validateContact,
  validateSellRequest,
  validateVehicle,
  validateLogin,
  VEHICLE_STATUSES,
};
