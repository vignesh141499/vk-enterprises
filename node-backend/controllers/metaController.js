const { BUSINESS_INFO, SERVICES_LIST } = require("../data/store");

function getHealth(_req, res) {
  res.status(200).json({
    ok: true,
    service: "VK Consultancy API",
    brand: BUSINESS_INFO.businessName,
    status: "healthy",
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
}

function getAbout(_req, res) {
  res.status(200).json({
    ok: true,
    about: BUSINESS_INFO,
  });
}

function getServices(_req, res) {
  res.status(200).json({
    ok: true,
    business: BUSINESS_INFO.businessName,
    services: SERVICES_LIST,
  });
}

module.exports = {
  getHealth,
  getAbout,
  getServices,
};
