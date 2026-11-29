export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
  "https://jellyfolio.me";

export const CONTACT_EMAIL =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "hello@jellyfolio.me";

export const PHOTO_SUBMIT_URL =
  process.env.NEXT_PUBLIC_PHOTO_SUBMIT_URL?.trim() || null;

export function buildPhotoSubmitHref({
  sku,
  name,
}: {
  sku: string;
  name: string;
}): string | null {
  if (!PHOTO_SUBMIT_URL) return null;
  try {
    const url = new URL(PHOTO_SUBMIT_URL);
    url.searchParams.set("sku", sku);
    url.searchParams.set("name", name);
    return url.toString();
  } catch {
    return PHOTO_SUBMIT_URL;
  }
}

export function buildPhotoMailtoHref({
  sku,
  name,
}: {
  sku: string;
  name: string;
}): string {
  const subject = `Photo submission: ${name} (${sku})`;
  const body = [
    "Hi JellyFolio,",
    "",
    `I'd like to share a photo for: ${name} (SKU: ${sku})`,
    `Page: ${SITE_URL}/product/${sku}`,
    "Credit handle (optional, e.g. Reddit/IG @username):",
    "",
    "(Please attach your photo to this email.)",
  ].join("\n");

  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;
}

export function buildRemovalMailtoHref(): string {
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    "JellyFolio — Image removal / DMCA request"
  )}`;
}
