const express = require("express");
const { getHealth, getAbout, getServices } = require("../controllers/metaController");
const {
  listVehicles,
  createVehicle,
  updateVehicle,
  updateSoldStatus,
  deleteVehicle,
} = require("../controllers/vehicleController");
const {
  listTestimonials,
  listFaqs,
  createSellRequest,
  createContact,
} = require("../controllers/inquiryController");
const {
  adminLogin,
  listSellRequests,
  listContacts,
} = require("../controllers/adminController");
const { requireAdmin } = require("../middleware/auth");
const {
  validateContact,
  validateSellRequest,
  validateVehicle,
  validateLogin,
} = require("../middleware/validate");

const router = express.Router();

// Health & business endpoints
router.get("/health", getHealth);
router.get("/about", getAbout);
router.get("/services", getServices);

// Public marketplace endpoints
router.get("/vehicles", listVehicles);
router.get("/testimonials", listTestimonials);
router.get("/faqs", listFaqs);
router.post("/sell-requests", validateSellRequest, createSellRequest);
router.post("/contact", validateContact, createContact);

// Admin endpoints
router.post("/admin/login", validateLogin, adminLogin);
router.post("/admin/vehicles", requireAdmin, validateVehicle, createVehicle);
router.put("/admin/vehicles/:id", requireAdmin, validateVehicle, updateVehicle);
router.patch("/admin/vehicles/:id/sold", requireAdmin, updateSoldStatus);
router.delete("/admin/vehicles/:id", requireAdmin, deleteVehicle);
router.get("/admin/sell-requests", requireAdmin, listSellRequests);
router.get("/admin/contacts", requireAdmin, listContacts);

module.exports = router;
