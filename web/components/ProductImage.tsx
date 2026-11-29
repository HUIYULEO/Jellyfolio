"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageOff } from "lucide-react";

export function ProductImage({
  src,
  alt,
  sizes,
  className = "object-contain p-3",
  priority = false,
  compact = false,
}: {
  src: string | null | undefined;
  alt: string;
  sizes?: string;
  className?: string;
  priority?: boolean;
  compact?: boolean;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = Boolean(src && failedSrc === src);

  if (!src || failed) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center gap-1 text-warm-400 select-none">
        <ImageOff className={compact ? "h-4 w-4" : "h-6 w-6 opacity-70"} />
        {!compact && (
          <span className="font-serif text-xs text-warm-600/70">No photo</span>
        )}
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      unoptimized
      sizes={sizes}
      priority={priority}
      referrerPolicy="no-referrer"
      className={className}
      onError={() => setFailedSrc(src)}
    />
  );
}
