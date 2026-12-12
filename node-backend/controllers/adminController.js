const { ADMIN_USERNAME, ADMIN_PASSWORD } = require("../config/env");
const { readStore } = require("../data/store");
const { ensureAdminConfigured, safeEqual, signToken } = require("../middleware/auth");

function adminLogin(req, res) {
  if (!ensureAdminConfigured(res)) return;
  const { username, password } = req.validatedBody;
  const userOk = safeEqual(username, ADMIN_USERNAME);
  const passOk = safeEqual(password, ADMIN_PASSWORD);
  if (!userOk || !passOk) {
    return res.status(401).json({ ok: false, detail: "Invalid username or password" });
  }
  return res.status(200).json({
    ok: true,
    token: signToken(ADMIN_USERNAME),
    username: ADMIN_USERNAME,
  });
}

function listSellRequests(_req, res) {
  const store = readStore();
  const items = [...store.sell_requests].sort((a, b) =>
    String(b.created_at || "").localeCompare(String(a.created_at || ""))
  );
  res.status(200).json({ ok: true, sell_requests: items });
}

function listContacts(_req, res) {
  const store = readStore();
  const items = [...store.contacts].sort((a, b) =>
    String(b.created_at || "").localeCompare(String(a.created_at || ""))
  );
  res.status(200).json({ ok: true, contacts: items });
}

module.exports = {
  adminLogin,
  listSellRequests,
  listContacts,
};
