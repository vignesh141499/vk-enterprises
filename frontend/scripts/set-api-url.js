const fs = require("fs");
const path = require("path");

const frontendDir = path.resolve(__dirname, "..");
const envPath = path.join(frontendDir, ".env");
const indexPath = path.join(frontendDir, "index.html");

let apiBaseUrl = process.env.API_BASE_URL || "";

if (!apiBaseUrl && fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, "");
    if (key === "API_BASE_URL") {
      apiBaseUrl = val;
      break;
    }
  }
}

const cleanUrl = apiBaseUrl.replace(/\/+$/, "");
let html = fs.readFileSync(indexPath, "utf8");
const metaTag = `<meta name="vk-api-base-url" content="${cleanUrl}" />`;

if (/<meta\s+name="vk-api-base-url"\s+content="[^"]*"\s*\/?>/i.test(html)) {
  html = html.replace(/<meta\s+name="vk-api-base-url"\s+content="[^"]*"\s*\/?>/i, metaTag);
} else {
  html = html.replace("</head>", `  ${metaTag}\n</head>`);
}

fs.writeFileSync(indexPath, html, "utf8");
console.log(`Updated vk-api-base-url in frontend/index.html (${cleanUrl || "same-origin"})`);
