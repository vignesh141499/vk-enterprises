const crypto = require("crypto");
const { readStore, writeStore } = require("../data/store");
const { VEHICLE_STATUSES } = require("../middleware/validate");

function listVehicles(req, res) {
  const { type, brand, max_price, search, sort = "newest" } = req.query;
  const store = readStore();
  let items = [...store.vehicles];

  if (type && String(type).toLowerCase() !== "all") {
    const t = String(type).trim().toLowerCase();
    items = items.filter((v) => String(v.type || "").toLowerCase() === t);
  }

  if (brand && String(brand).toLowerCase() !== "all") {
    const b = String(brand).trim().toLowerCase();
    items = items.filter((v) => String(v.brand || "").toLowerCase().includes(b));
  }

  if (max_price !== undefined && max_price !== "") {
    const maxVal = Number(max_price);
    if (Number.isFinite(maxVal) && maxVal > 0) {
      items = items.filter((v) => Number(v.price) <= maxVal);
    }
  }

  if (search && String(search).trim()) {
    const q = String(search).trim().toLowerCase();
    items = items.filter((v) =>
      [v.name, v.brand, v.location, v.type, v.fuel]
        .map((field) => String(field || "").toLowerCase())
        .some((field) => field.includes(q))
    );
  }

  if (sort === "price_asc") {
    items.sort((a, b) => (a.price || 0) - (b.price || 0));
  } else if (sort === "km_asc") {
    items.sort((a, b) => (a.km || 0) - (b.km || 0));
  } else {
    items.sort((a, b) => {
      if ((b.year || 0) !== (a.year || 0)) return (b.year || 0) - (a.year || 0);
      return String(b.created_at || "").localeCompare(String(a.created_at || ""));
    });
  }

  res.status(200).json({ ok: true, vehicles: items });
}

function createVehicle(req, res) {
  const store = readStore();
  const vehicle = {
    id: crypto.randomUUID(),
    ...req.validatedBody,
    created_at: new Date().toISOString(),
  };
  store.vehicles.push(vehicle);
  writeStore(store);
  res.status(201).json({ ok: true, vehicle });
}

function updateVehicle(req, res) {
  const { id } = req.params;
  const store = readStore();
  const idx = store.vehicles.findIndex((v) => String(v.id) === String(id));
  if (idx === -1) {
    return res.status(404).json({ ok: false, detail: "Vehicle not found" });
  }
  const updated = {
    ...store.vehicles[idx],
    ...req.validatedBody,
    id: store.vehicles[idx].id,
  };
  store.vehicles[idx] = updated;
  writeStore(store);
  return res.status(200).json({ ok: true, vehicle: updated });
}

function updateSoldStatus(req, res) {
  const { id } = req.params;
  const status = req.body?.status ? String(req.body.status).trim() : "sold";
  if (!VEHICLE_STATUSES.has(status)) {
    return res.status(400).json({ ok: false, detail: "Status must be 'available' or 'sold'" });
  }
  const store = readStore();
  const idx = store.vehicles.findIndex((v) => String(v.id) === String(id));
  if (idx === -1) {
    return res.status(404).json({ ok: false, detail: "Vehicle not found" });
  }
  store.vehicles[idx].status = status;
  writeStore(store);
  return res.status(200).json({ ok: true, status });
}

function deleteVehicle(req, res) {
  const { id } = req.params;
  const store = readStore();
  const idx = store.vehicles.findIndex((v) => String(v.id) === String(id));
  if (idx === -1) {
    return res.status(404).json({ ok: false, detail: "Vehicle not found" });
  }
  store.vehicles.splice(idx, 1);
  writeStore(store);
  return res.status(200).json({ ok: true });
}

module.exports = {
  listVehicles,
  createVehicle,
  updateVehicle,
  updateSoldStatus,
  deleteVehicle,
};
