"use client";

import { useEffect, useState } from "react";
import { Camera, Check, Copy, ExternalLink, Mail, X } from "lucide-react";
import {
  CONTACT_EMAIL,
  buildPhotoMailtoHref,
  buildPhotoSubmitHref,
} from "@/lib/site";

export function SharePhotoButton({
  sku,
  name,
  hasPhoto,
}: {
  sku: string;
  name: string;
  hasPhoto: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const externalFormHref = buildPhotoSubmitHref({ sku, name });
  const mailtoHref = buildPhotoMailtoHref({ sku, name });

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard permission unavailable
    }
  }

  const label = hasPhoto ? "Share your photo" : "Add a photo";

  if (externalFormHref) {
    return (
      <a
        href={externalFormHref}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium text-warm-700 bg-warm-100/80 hover:bg-warm-200/70 hover:text-warm-900 border border-warm-200/80 transition-colors"
        title="Own this Jellycat? Share a real collector photo"
      >
        <Camera className="h-3 w-3 text-warm-600" />
        <span>{label}</span>
        <ExternalLink className="h-2.5 w-2.5 opacity-60" />
      </a>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium text-warm-700 bg-warm-100/80 hover:bg-warm-200/70 hover:text-warm-900 border border-warm-200/80 transition-colors cursor-pointer"
        title="Own this Jellycat? Share a real collector photo"
      >
        <Camera className="h-3 w-3 text-warm-600" />
        <span>{label}</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="share-photo-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-warm-900/45 backdrop-blur-[2px]"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="relative w-full max-w-md rounded-card bg-warm-50 border border-warm-200 p-6 shadow-xl">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="absolute top-4 right-4 rounded-full p-1.5 text-warm-600 hover:text-warm-900 hover:bg-warm-200/60 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="inline-flex items-center gap-1.5 rounded-full bg-warm-100 border border-warm-200 px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-warm-700 mb-3">
              <Camera className="h-3 w-3 text-warm-600" />
              Community Archive
            </div>

            <h2
              id="share-photo-title"
              className="font-serif text-xl font-semibold text-warm-900 leading-snug"
            >
              Own this Jellycat? Share a photo
            </h2>

            <p className="mt-2 text-sm text-warm-700 leading-relaxed">
              We&apos;re replacing stock reference images with real collector
              photos. Email us a clear shot of yours and we&apos;ll credit your
              handle once approved.
            </p>

            <div className="mt-4 rounded-[14px] bg-white border border-warm-200/90 px-3.5 py-2.5 text-xs text-warm-700 flex items-center justify-between gap-2">
              <span className="font-medium text-warm-900 truncate">{name}</span>
              <span className="font-mono text-[11px] text-warm-600 flex-shrink-0">
                {sku}
              </span>
            </div>

            <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
              <a
                href={mailtoHref}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-warm-900 hover:bg-warm-700 text-warm-50 px-5 py-2.5 text-sm font-semibold transition-colors"
              >
                <Mail className="h-4 w-4" />
                Send via email
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-white hover:bg-warm-100 text-warm-800 border border-warm-200 px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-moss" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-warm-600" />
                    Copy email
                  </>
                )}
              </button>
            </div>

            <p className="mt-3 text-[11px] text-warm-700/75 text-center">
              Send directly to{" "}
              <span className="font-mono text-warm-800">{CONTACT_EMAIL}</span>{" "}
              with SKU <span className="font-mono">{sku}</span>.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
