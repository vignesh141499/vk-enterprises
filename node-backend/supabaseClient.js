const { createClient } = require("@supabase/supabase-js");

function cleanEnvValue(value) {
  return String(value || "")
    .trim()
    .replace(/^['"]|['"]$/g, "");
}

const rawUrl = cleanEnvValue(process.env.SUPABASE_URL);
const supabaseKey = cleanEnvValue(process.env.SUPABASE_SERVICE_ROLE_KEY);

if (!rawUrl || !supabaseKey) {
  throw new Error("Supabase environment variables are missing.");
}

let parsedUrl;
try {
  parsedUrl = new URL(rawUrl);
} catch {
  throw new Error("SUPABASE_URL is not a valid URL.");
}

if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
  throw new Error("SUPABASE_URL must use http or https protocol.");
}

const supabaseUrl = parsedUrl.origin;
console.log(`Supabase client initialized for host: ${parsedUrl.hostname}`);

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

module.exports = supabase;
