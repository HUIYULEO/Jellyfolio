import Link from "next/link";
import { Sparkles, TrendingUp, Mail, ShieldCheck } from "lucide-react";
import { CONTACT_EMAIL, buildRemovalMailtoHref } from "@/lib/site";

const EXPLORE_LINKS = [
  { label: "Browse Catalog", href: "/search" },
  { label: "Bunnies", href: "/search?category=Bunnies" },
  {
    label: "Amuseables",
    href: "/search?category=Amuseables%20Food%20%26%20Drink",
  },
  {
    label: "Dragons & Dinosaurs",
    href: "/search?category=Dragons%20%26%20Dinosaurs",
  },
  { label: "Woodland Animals", href: "/search?category=Woodland%20Animals" },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 border-t border-warm-800 bg-warm-900 text-warm-200">
      <div className="max-w-6xl mx-auto px-6 pt-14 pb-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand */}
          <div className="lg:col-span-4 space-y-4">
            <Link
              href="/"
              className="group inline-flex items-center gap-2.5 focus:outline-none"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-warm-50/10 border border-warm-50/15 text-warm-50 group-hover:bg-warm-500/30 transition-colors">
                <Sparkles className="h-4 w-4 text-warm-300" />
              </span>
              <span className="font-serif text-xl font-semibold tracking-tight text-warm-50">
                JellyFolio
              </span>
            </Link>

            <p className="text-sm leading-relaxed text-warm-300/85 max-w-xs">
              Independent market valuation index for Jellycat collectors —
              resale medians, retirement premiums, and historical sales data.
            </p>

            <div className="inline-flex items-center gap-2 rounded-full bg-white/5 border border-white/10 px-3 py-1 text-[11px] font-mono text-warm-300">
              <span className="h-1.5 w-1.5 rounded-full bg-moss" />
              90-day verified resale index
            </div>
          </div>

          {/* Explore */}
          <div className="lg:col-span-2 space-y-3.5">
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-warm-50">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm">
              {EXPLORE_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-warm-300/85 hover:text-warm-50 transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Price Tracking */}
          <div className="lg:col-span-3 space-y-3.5">
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-warm-50">
              Price Tracking
            </h3>
            <p className="text-sm leading-relaxed text-warm-300/85">
              Market values are calculated from historical online marketplace
              sold listings with outlier filtering and updated regularly. Data
              is provided for informational purposes only.
            </p>
            <Link
              href="/methodology"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-warm-400 hover:text-warm-200 transition-colors"
            >
              <TrendingUp className="h-4 w-4" />
              Valuation methodology
            </Link>
          </div>

          {/* Legal & Support */}
          <div className="lg:col-span-3 space-y-3.5">
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-warm-50">
              Legal &amp; Support
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/privacy"
                  className="text-warm-300/85 hover:text-warm-50 transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="text-warm-300/85 hover:text-warm-50 transition-colors"
                >
                  Terms &amp; Disclaimer
                </Link>
              </li>
              <li>
                <a
                  href={buildRemovalMailtoHref()}
                  className="inline-flex items-center gap-1.5 text-warm-300/85 hover:text-warm-50 transition-colors"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-warm-400" />
                  Image Removal / DMCA
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="inline-flex items-center gap-1.5 text-warm-300/85 hover:text-warm-50 transition-colors break-all"
                >
                  <Mail className="h-3.5 w-3.5 text-warm-400 flex-shrink-0" />
                  {CONTACT_EMAIL}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Trademark Bar */}
        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-warm-400/80">
          <p>
            &copy; {year} JellyFolio. Not affiliated with, endorsed by, or
            sponsored by Jellycat Limited.
          </p>
          <p>All trademarks belong to their respective owners.</p>
        </div>
      </div>
    </footer>
  );
}
