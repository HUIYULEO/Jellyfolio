import Link from "next/link";
import { Sparkles } from "lucide-react";

const NAV_LINKS = [
  { label: "Explore", href: "/search" },
  { label: "Bunnies", href: "/search?category=Bunnies" },
  { label: "Amuseables", href: "/search?category=Amuseables%20Food%20%26%20Drink" },
  { label: "Dragons", href: "/search?category=Dragons%20%26%20Dinosaurs" },
];

export function Navbar() {
  return (
    <nav className="sticky top-0 z-30 border-b border-warm-200/70 bg-warm-50/85 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="group flex items-center gap-2.5 focus:outline-none"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-warm-900 text-warm-50 shadow-sm group-hover:bg-warm-600 transition-colors">
            <Sparkles className="h-4 w-4" />
          </span>
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-xl font-semibold tracking-tight text-warm-900">
              JellyFolio
            </span>
            <span className="hidden sm:inline-block font-mono text-[10px] uppercase tracking-widest text-warm-600 bg-warm-100 border border-warm-200 px-2 py-0.5 rounded-full">
              Index
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium text-warm-700 hover:text-warm-900 hover:bg-warm-100 transition-colors whitespace-nowrap"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
