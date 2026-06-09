let validated = false;

export function validateServerEnv() {
  if (validated) return;

  if (process.env.NODE_ENV === "production" && !process.env.ADMIN_SESSION_SECRET) {
    throw new Error("ADMIN_SESSION_SECRET is required in production.");
  }

  validated = true;
}

validateServerEnv();
