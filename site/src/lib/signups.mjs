import { createHash, randomBytes } from "node:crypto";
import { get, put } from "@vercel/blob";

const ALLOWED_STATES = new Set(["MS", "AL", "GA", "FL", "NC", "SC", "Other"]);
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function storageConfigured() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
}

export function normalizeEmail(value) {
  return String(value || "")
    .trim()
    .toLowerCase();
}

export function isValidEmail(email) {
  return email.length <= 254 && EMAIL_PATTERN.test(email);
}

function emailPath(email) {
  const hash = createHash("sha256").update(email).digest("hex");
  return `signups/${hash}.json`;
}

function tokenPath(token) {
  return `tokens/${token}.json`;
}

async function readJson(pathname) {
  try {
    const result = await get(pathname, { access: "private", useCache: false });
    if (!result || result.statusCode === 404) return null;
    if (result.statusCode !== 200 || !result.stream) return null;
    const text = await new Response(result.stream).text();
    return text ? JSON.parse(text) : null;
  } catch (error) {
    const name = error && error.name;
    if (name === "BlobNotFoundError") return null;
    throw error;
  }
}

async function writeJson(pathname, value) {
  await put(pathname, JSON.stringify(value), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
    cacheControlMaxAge: 60,
  });
}

export function parseSignupInput(body) {
  const honeypot = String(body.website || body.company || "").trim();
  const email = normalizeEmail(body.email);
  const firstName = String(body.firstName || body.first_name || "")
    .trim()
    .slice(0, 80);
  const stateRaw = String(body.state || "").trim();
  const state = stateRaw === "" ? "" : stateRaw;
  return { honeypot, email, firstName, state };
}

export async function saveSignup(input) {
  if (input.honeypot) {
    return {
      ok: true,
      status: 200,
      code: "accepted",
      message: "You are on the list. Watch your inbox for Harvest Institute updates.",
    };
  }

  if (!isValidEmail(input.email)) {
    return {
      ok: false,
      status: 400,
      code: "invalid_email",
      message: "Enter a valid email address.",
    };
  }

  if (input.state && !ALLOWED_STATES.has(input.state)) {
    return {
      ok: false,
      status: 400,
      code: "invalid_state",
      message: "Choose MS, AL, GA, FL, NC, SC, or Other.",
    };
  }

  if (!storageConfigured()) {
    return {
      ok: false,
      status: 503,
      code: "storage_unconfigured",
      message: "Sign-ups open soon. The Harvest Institute list is not connected yet.",
    };
  }

  const path = emailPath(input.email);
  const existing = await readJson(path);
  const now = new Date().toISOString();

  if (existing && !existing.unsubscribedAt) {
    return {
      ok: true,
      status: 200,
      code: "already_subscribed",
      message: "That email is already on the list. You will keep getting updates.",
    };
  }

  const token = existing?.token || randomBytes(24).toString("hex");
  const record = {
    email: input.email,
    firstName: input.firstName || existing?.firstName || "",
    state: input.state || existing?.state || "",
    token,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
    unsubscribedAt: null,
    consent: "We'll email you updates from the Harvest Institute. Unsubscribe anytime.",
  };

  await writeJson(path, record);
  await writeJson(tokenPath(token), { email: input.email, path });

  return {
    ok: true,
    status: 200,
    code: existing?.unsubscribedAt ? "resubscribed" : "subscribed",
    message: "You are on the list. Watch your inbox for Harvest Institute updates.",
  };
}

export async function unsubscribeByToken(token) {
  if (!storageConfigured()) {
    return {
      ok: false,
      status: 503,
      code: "storage_unconfigured",
      message: "Unsubscribe is not available until the sign-up list is connected.",
    };
  }

  const clean = String(token || "").trim();
  if (!/^[a-f0-9]{48}$/.test(clean)) {
    return {
      ok: false,
      status: 400,
      code: "invalid_token",
      message: "That unsubscribe link is not valid.",
    };
  }

  const pointer = await readJson(tokenPath(clean));
  if (!pointer?.path) {
    return {
      ok: false,
      status: 404,
      code: "not_found",
      message: "That unsubscribe link is not valid or was already used.",
    };
  }

  const record = await readJson(pointer.path);
  if (!record) {
    return {
      ok: false,
      status: 404,
      code: "not_found",
      message: "That unsubscribe link is not valid or was already used.",
    };
  }

  if (record.unsubscribedAt) {
    return {
      ok: true,
      status: 200,
      code: "already_unsubscribed",
      message: "This email is already unsubscribed from Harvest Institute updates.",
    };
  }

  record.unsubscribedAt = new Date().toISOString();
  record.updatedAt = record.unsubscribedAt;
  await writeJson(pointer.path, record);

  return {
    ok: true,
    status: 200,
    code: "unsubscribed",
    message: "You are unsubscribed. The Harvest Institute will not email this address.",
  };
}
