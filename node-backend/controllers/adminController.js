const { ADMIN_USERNAME, ADMIN_PASSWORD } = require("../config/env");
const { readStore } = require("../data/store");
const { ensureAdminConfigured, safeEqual, signToken } = require("../middleware/auth");
const supabase = require("../supabaseClient");
const { logSupabaseError } = require("../utils/logSupabaseError");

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

async function listContacts(_req, res) {
  try {
    const { data, error } = await supabase
      .from("contacts")
      .select("id, name, phone, email, message, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      logSupabaseError("Supabase contacts query failed", error);
      return res.status(500).json({ ok: false, detail: "Failed to retrieve contact messages." });
    }

    return res.status(200).json({ ok: true, contacts: data || [] });
  } catch (err) {
    logSupabaseError("Unexpected error retrieving contacts", err);
    return res.status(500).json({ ok: false, detail: "Failed to retrieve contact messages." });
  }
}

module.exports = {
  adminLogin,
  listSellRequests,
  listContacts,
};
