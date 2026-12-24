// =================================================
// THE KEEPSAKE STUDIO — PRIVATE PHOTO EDGE FUNCTION
// Handles authenticated/rate-limited uploads, signed URLs,
// creator-verified photo updates/revocations, and orphan cleanup.
// =================================================

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const BUCKET = "letter-photos";
const MAX_FILE_BYTES = 3 * 1024 * 1024; // 3 MB
const SIGNED_URL_TTL_SECONDS = 3600; // 1 hour
const SAFE_PHOTO_REGEX = /^[A-Za-z0-9_-]{12,180}\.(jpg|jpeg|png|webp)$/;

const ALLOWED_ORIGINS = (Deno.env.get("ALLOWED_ORIGINS") || "*").split(",").map((s) => s.trim());

function corsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get("origin") || "*";
  const allowOrigin =
    ALLOWED_ORIGINS.includes("*") || ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0] || "*";

  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };
}

function jsonResponse(req: Request, status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders(req),
      "Content-Type": "application/json",
    },
  });
}

async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

async function signUploadToken(photoPath: string, secret: string): Promise<string> {
  const expiresAt = Date.now() + 30 * 60 * 1000; // 30 minutes
  const payload = `${photoPath}:${expiresAt}`;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
  const sigHex = Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
  return `${expiresAt}.${sigHex}`;
}

async function verifyUploadToken(photoPath: string, token: string, secret: string): Promise<boolean> {
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const expiresAt = Number(parts[0]);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) return false;

  const payload = `${photoPath}:${expiresAt}`;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["verify"],
  );
  const sigBytes = new Uint8Array((parts[1].match(/.{1,2}/g) || []).map((h) => parseInt(h, 16)));
  if (sigBytes.length !== 32) return false;
  return await crypto.subtle.verify("HMAC", key, sigBytes, new TextEncoder().encode(payload));
}

function detectImageMimeFromBytes(bytes: Uint8Array): "image/jpeg" | "image/png" | "image/webp" | null {
  if (bytes.length < 12) return null;
  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }
  // WebP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }
  return null;
}

function extensionForMime(mime: "image/jpeg" | "image/png" | "image/webp"): string {
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  return "jpg";
}

function generateSafeFilename(ext: string): string {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `ks_${hex}.${ext}`;
}

function getClientIp(req: Request): string {
  const cfIp = req.headers.get("cf-connecting-ip");
  if (cfIp) return cfIp.trim();
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

async function verifyTurnstileIfConfigured(token: string | null, ip: string): Promise<boolean> {
  const secret = Deno.env.get("TURNSTILE_SECRET_KEY");
  if (!secret) {
    // Turnstile not yet configured in Edge Function secrets
    return true;
  }
  if (!token) return false;

  const form = new FormData();
  form.append("secret", secret);
  form.append("response", token);
  if (ip && ip !== "unknown") form.append("remoteip", ip);

  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: form,
  });
  if (!res.ok) return false;
  const data = await res.json();
  return Boolean(data.success);
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders(req) });
  }

  if (req.method !== "POST") {
    return jsonResponse(req, 405, { error: "Method not allowed" });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse(req, 500, { error: "Server configuration missing" });
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const contentType = req.headers.get("content-type") || "";

  // -------------------------------------------------
  // 1. MULTIPART PHOTO UPLOAD (action = upload)
  // -------------------------------------------------
  if (contentType.includes("multipart/form-data")) {
    const formData = await req.formData();
    const file = formData.get("file");
    const turnstileToken = formData.get("turnstile_token");

    if (!(file instanceof File)) {
      return jsonResponse(req, 400, { error: "Missing image file" });
    }

    if (file.size === 0 || file.size > MAX_FILE_BYTES) {
      return jsonResponse(req, 400, { error: "Image must be between 1 byte and 3 MB" });
    }

    const clientIp = getClientIp(req);
    const turnstileOk = await verifyTurnstileIfConfigured(
      typeof turnstileToken === "string" ? turnstileToken : null,
      clientIp,
    );
    if (!turnstileOk) {
      return jsonResponse(req, 403, { error: "Verification check failed. Please try again." });
    }

    const ipHash = await sha256Hex(`upload:${clientIp}`);
    const { data: allowed, error: rateErr } = await admin.rpc("check_upload_rate_limit", {
      p_ip_hash: ipHash,
      p_max_requests: 10,
      p_window_seconds: 900,
    });
    if (rateErr || allowed !== true) {
      return jsonResponse(req, 429, { error: "Too many photo uploads. Please wait a few minutes and try again." });
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    const detectedMime = detectImageMimeFromBytes(bytes);
    if (!detectedMime) {
      return jsonResponse(req, 400, { error: "Unsupported or invalid image file. Use JPEG, PNG, or WebP." });
    }

    const photoPath = generateSafeFilename(extensionForMime(detectedMime));
    const { error: uploadErr } = await admin.storage.from(BUCKET).upload(photoPath, bytes, {
      contentType: detectedMime,
      upsert: false,
    });

    if (uploadErr) {
      return jsonResponse(req, 500, { error: "Could not store photograph" });
    }

    const uploadToken = await signUploadToken(photoPath, serviceRoleKey);
    return jsonResponse(req, 200, { photoPath, uploadToken });
  }

  // -------------------------------------------------
  // 2. JSON ACTIONS: sign | update_letter | revoke_letter | abandon | cleanup_orphans
  // -------------------------------------------------
  let payload: Record<string, unknown>;
  try {
    payload = await req.json();
  } catch {
    return jsonResponse(req, 400, { error: "Invalid JSON body" });
  }

  const action = typeof payload.action === "string" ? payload.action : "";

  // 2a. Generate short-lived signed URL ONLY for the photo_path stored on share_id
  if (action === "sign") {
    const shareId = typeof payload.share_id === "string" ? payload.share_id.trim() : "";
    if (shareId.length < 10) {
      return jsonResponse(req, 400, { error: "Invalid share_id" });
    }

    const { data: letter, error: fetchErr } = await admin
      .from("letters")
      .select("photo_path")
      .eq("share_id", shareId)
      .maybeSingle();

    if (fetchErr || !letter || !letter.photo_path || !SAFE_PHOTO_REGEX.test(letter.photo_path)) {
      return jsonResponse(req, 404, { error: "Photo not found for this letter" });
    }

    const { data: signed, error: signErr } = await admin.storage
      .from(BUCKET)
      .createSignedUrl(letter.photo_path, SIGNED_URL_TTL_SECONDS);

    if (signErr || !signed?.signedUrl) {
      return jsonResponse(req, 500, { error: "Could not generate signed URL" });
    }

    return jsonResponse(req, 200, { signedUrl: signed.signedUrl, expiresIn: SIGNED_URL_TTL_SECONDS });
  }

  // 2b. Update letter & delete superseded/removed photo from storage using DB's authoritative photo_path
  if (action === "update_letter") {
    const shareId = typeof payload.share_id === "string" ? payload.share_id.trim() : "";
    const editToken = typeof payload.edit_token === "string" ? payload.edit_token : "";
    if (shareId.length < 10 || editToken.length < 20) {
      return jsonResponse(req, 401, { error: "Invalid share link or edit token" });
    }

    const tokenHash = await sha256Hex(editToken);
    const { data: existing, error: lookupErr } = await admin
      .from("letters")
      .select("photo_path")
      .eq("share_id", shareId)
      .eq("edit_token_hash", tokenHash)
      .maybeSingle();

    if (lookupErr || !existing) {
      return jsonResponse(req, 403, { error: "Not authorized to update this letter" });
    }

    const newPhotoPath = typeof payload.photo_path === "string" && payload.photo_path.trim()
      ? payload.photo_path.trim()
      : null;

    const { data: updated, error: updateErr } = await admin.rpc("update_letter", {
      p_share_id: shareId,
      p_edit_token: editToken,
      p_recipient: typeof payload.recipient === "string" ? payload.recipient : "",
      p_title: typeof payload.title === "string" ? payload.title : "",
      p_message: typeof payload.message === "string" ? payload.message : "",
      p_sender: typeof payload.sender === "string" ? payload.sender : "",
      p_font: typeof payload.font === "string" ? payload.font : "",
      p_paper_theme: typeof payload.paper_theme === "string" ? payload.paper_theme : "cream",
      p_background: typeof payload.background === "string" ? payload.background : "#fffbf2",
      p_decorations: Array.isArray(payload.decorations) ? payload.decorations : [],
      p_photo_path: newPhotoPath,
    });

    if (updateErr) {
      return jsonResponse(req, 400, { error: updateErr.message || "Could not update letter" });
    }

    // Delete old photo ONLY after update succeeds and only if it changed/was removed
    if (existing.photo_path && existing.photo_path !== newPhotoPath) {
      await admin.storage.from(BUCKET).remove([existing.photo_path]);
    }

    const row = Array.isArray(updated) ? updated[0] : updated;
    return jsonResponse(req, 200, row);
  }

  // 2c. Revoke letter & delete authoritative photo_path from storage
  if (action === "revoke_letter") {
    const shareId = typeof payload.share_id === "string" ? payload.share_id.trim() : "";
    const editToken = typeof payload.edit_token === "string" ? payload.edit_token : "";
    if (shareId.length < 10 || editToken.length < 20) {
      return jsonResponse(req, 401, { error: "Invalid share link or edit token" });
    }

    const tokenHash = await sha256Hex(editToken);
    const { data: existing, error: lookupErr } = await admin
      .from("letters")
      .select("photo_path")
      .eq("share_id", shareId)
      .eq("edit_token_hash", tokenHash)
      .maybeSingle();

    if (lookupErr || !existing) {
      return jsonResponse(req, 403, { error: "Not authorized to revoke this letter" });
    }

    const { error: revokeErr } = await admin.rpc("revoke_letter", {
      p_share_id: shareId,
      p_edit_token: editToken,
    });

    if (revokeErr) {
      return jsonResponse(req, 403, { error: revokeErr.message || "Not authorized to revoke this letter" });
    }

    if (existing.photo_path) {
      await admin.storage.from(BUCKET).remove([existing.photo_path]);
    }

    return jsonResponse(req, 200, { revoked: true });
  }

  // 2d. Abandon an unattached upload if letter creation/update failed
  if (action === "abandon") {
    const photoPath = typeof payload.photo_path === "string" ? payload.photo_path.trim() : "";
    const uploadToken = typeof payload.upload_token === "string" ? payload.upload_token : "";
    if (!SAFE_PHOTO_REGEX.test(photoPath) || !uploadToken) {
      return jsonResponse(req, 400, { error: "Invalid upload cleanup request" });
    }

    const tokenValid = await verifyUploadToken(photoPath, uploadToken, serviceRoleKey);
    if (!tokenValid) {
      return jsonResponse(req, 403, { error: "Invalid upload token" });
    }

    // Extra safety: never delete a file that is referenced by any letter row
    const { data: referenced } = await admin
      .from("letters")
      .select("id")
      .eq("photo_path", photoPath)
      .limit(1);

    if (referenced && referenced.length > 0) {
      return jsonResponse(req, 409, { error: "Photo is attached to a saved letter" });
    }

    await admin.storage.from(BUCKET).remove([photoPath]);
    return jsonResponse(req, 200, { cleaned: true });
  }

  // 2e. Cleanup abandoned/orphaned uploads older than 2 hours
  if (action === "cleanup_orphans") {
    const { data: files, error: listErr } = await admin.storage.from(BUCKET).list("", { limit: 200 });
    if (listErr || !files) {
      return jsonResponse(req, 500, { error: "Could not list storage objects" });
    }

    const cutoffMs = Date.now() - 2 * 60 * 60 * 1000;
    const candidates = files
      .filter((f) => f.name && SAFE_PHOTO_REGEX.test(f.name) && f.created_at && Date.parse(f.created_at) < cutoffMs)
      .map((f) => f.name);

    if (candidates.length === 0) {
      return jsonResponse(req, 200, { deletedCount: 0 });
    }

    const { data: activeRows } = await admin
      .from("letters")
      .select("photo_path")
      .in("photo_path", candidates);

    const activeSet = new Set((activeRows || []).map((r: { photo_path: string }) => r.photo_path));
    const orphans = candidates.filter((name) => !activeSet.has(name));

    if (orphans.length > 0) {
      await admin.storage.from(BUCKET).remove(orphans);
    }

    return jsonResponse(req, 200, { deletedCount: orphans.length });
  }

  return jsonResponse(req, 400, { error: "Unknown action" });
});
