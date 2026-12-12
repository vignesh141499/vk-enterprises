const crypto = require("crypto");
const { readStore, writeStore } = require("../data/store");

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

function createContact(req, res) {
  const store = readStore();
  const record = {
    id: crypto.randomUUID(),
    ...req.validatedBody,
    created_at: new Date().toISOString(),
  };
  store.contacts.push(record);
  writeStore(store);
  res.status(201).json({ ok: true, id: record.id });
}

module.exports = {
  listTestimonials,
  listFaqs,
  createSellRequest,
  createContact,
};
