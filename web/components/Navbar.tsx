"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const NAV_LINKS = [
  { label: "Catalog", href: "/search" },
  { label: "Bunnies", href: "/search?category=Bunnies" },
  {
    label: "Amuseables",
    href: "/search?category=Amuseables%20Food%20%26%20Drink",
  },
  { label: "Dragons", href: "/search?category=Dragons%20%26%20Dinosaurs" },
  { label: "Methodology", href: "/methodology" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-30 transition-[background-color,border-color,box-shadow] duration-200 ${
        scrolled
          ? "bg-white/90 backdrop-blur-md border-b border-warm-200 shadow-[0_1px_12px_-4px_rgba(20,41,54,0.08)]"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <nav
        aria-label="Primary"
        className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-6"
      >
        <Link
          href="/"
          className="group flex items-center gap-2.5 focus:outline-none flex-shrink-0"
        >
          <span
            aria-hidden="true"
            className="h-3 w-3 rounded-full bg-warm-500 transition-transform duration-200 group-hover:scale-110"
          />
          <span className="font-serif text-[23px] font-semibold tracking-[-0.03em] text-warm-900">
            JellyFolio
          </span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-6 overflow-x-auto">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="px-1.5 sm:px-0 py-1 text-[13px] font-medium text-warm-700 hover:text-warm-900 transition-colors duration-150 whitespace-nowrap"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
