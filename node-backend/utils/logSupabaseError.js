function logSupabaseError(context, err) {
  if (!err) {
    console.error(`${context}: Unknown error (no error object returned)`);
    return;
  }

  const info = {
    message: err.message || "Unknown error",
    code: err.code || undefined,
    details: err.details || undefined,
    hint: err.hint || undefined,
  };

  if (err.cause && typeof err.cause === "object") {
    info.cause = {
      name: err.cause.name,
      message: err.cause.message,
      code: err.cause.code,
      errno: err.cause.errno,
      syscall: err.cause.syscall,
      hostname: err.cause.hostname,
    };
  }

  // Note: some Supabase errors embed network cause text inside err.details or err.message
  console.error(`${context}:`, JSON.stringify(info));
}

module.exports = { logSupabaseError };
