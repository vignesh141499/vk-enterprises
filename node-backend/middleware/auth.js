const crypto = require("crypto");
const { ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_SECRET } = require("../config/env");

function isAdminConfigured() {
  return Boolean(ADMIN_USERNAME && ADMIN_PASSWORD && ADMIN_SECRET);
}

function ensureAdminConfigured(res) {
  if (!isAdminConfigured()) {
    res.status(503).json({
      ok: false,
      detail: "Admin authentication is disabled: required credentials are not configured",
    });
    return false;
  }
  return true;
}

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a || ""), "utf8");
  const bufB = Buffer.from(String(b || ""), "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function signToken(username) {
  const exp = Math.floor(Date.now() / 1000) + 86400;
  const payload = `${username}:${exp}`;
  const sig = crypto.createHmac("sha256", ADMIN_SECRET).update(payload).digest("hex");
  return Buffer.from(`${username}:${exp}:${sig}`, "utf8").toString("base64url");
}

function verifyToken(token) {
  const decoded = Buffer.from(String(token), "base64url").toString("utf8");
  const parts = decoded.split(":");
  if (parts.length !== 3) throw new Error("Invalid token format");
  const [username, expStr, sig] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
    throw new Error("Token expired");
  }
  const expected = crypto
    .createHmac("sha256", ADMIN_SECRET)
    .update(`${username}:${expStr}`)
    .digest("hex");
  if (!safeEqual(sig, expected)) {
    throw new Error("Invalid signature");
  }
  return username;
}

function requireAdmin(req, res, next) {
  if (!ensureAdminConfigured(res)) return;
  const auth = req.headers.authorization || "";
  if (!auth.startsWith("Bearer ")) {
    return res.status(401).json({ ok: false, detail: "Admin authentication required" });
  }
  const token = auth.slice(7).trim();
  try {
    req.adminUser = verifyToken(token);
    return next();
  } catch {
    return res.status(401).json({ ok: false, detail: "Invalid or expired admin session" });
  }
}

module.exports = {
  ensureAdminConfigured,
  safeEqual,
  signToken,
  requireAdmin,
};
