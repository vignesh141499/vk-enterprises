const crypto = require("crypto");
const { readStore, writeStore } = require("../data/store");
const supabase = require("../supabaseClient");
const { logSupabaseError } = require("../utils/logSupabaseError");

const inFlightContacts = new Set();

function listTestimonials(_req, res) {
  const store = readStore();
  res.status(200).json({ ok: true, testimonials: store.testimonials });
}

function listFaqs(_req, res) {
  const store = readStore();
  res.status(200).json({ ok: true, faqs: store.faqs });
}

function createSellRequest(req, res) {
  const store = readStore();
  const record = {
    id: crypto.randomUUID(),
    ...req.validatedBody,
    created_at: new Date().toISOString(),
  };
  store.sell_requests.push(record);
  writeStore(store);
  res.status(201).json({ ok: true, id: record.id });
}

async function createContact(req, res) {
  const { name, phone, email, message } = req.validatedBody;
  const dedupeKey = crypto
    .createHash("sha256")
    .update(`${email.toLowerCase()}|${phone}|${message}`)
    .digest("hex");

  if (inFlightContacts.has(dedupeKey)) {
    return res.status(409).json({ ok: false, detail: "Enquiry submission already in progress." });
  }

  inFlightContacts.add(dedupeKey);
  try {
    const { data, error } = await supabase
      .from("contacts")
      .insert([{ name, phone, email, message }])
      .select("id")
      .single();

    if (error || !data || !data.id) {
      logSupabaseError("Supabase contact insert failed", error || new Error("No record ID returned"));
      return res.status(500).json({ ok: false, detail: "Failed to save contact enquiry." });
    }

    return res.status(201).json({ ok: true, id: data.id });
  } catch (err) {
    logSupabaseError("Unexpected contact submission error", err);
    return res.status(500).json({ ok: false, detail: "Failed to save contact enquiry." });
  } finally {
    inFlightContacts.delete(dedupeKey);
  }
}

module.exports = {
  listTestimonials,
  listFaqs,
  createSellRequest,
  createContact,
};
