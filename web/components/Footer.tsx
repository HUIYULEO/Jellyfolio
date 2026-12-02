import Link from "next/link";
import { TrendingUp, Mail, ShieldCheck } from "lucide-react";
import { CONTACT_EMAIL, buildRemovalMailtoHref } from "@/lib/site";

const EXPLORE_LINKS = [
  { label: "Browse catalog", href: "/search" },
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
    <footer className="mt-24 border-t border-warm-800 bg-warm-900 text-sky-100/90">
      <div className="max-w-6xl mx-auto px-6 pt-14 pb-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand */}
          <div className="lg:col-span-4 space-y-3.5">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 focus:outline-none"
            >
              <span
                aria-hidden="true"
                className="h-3 w-3 rounded-full bg-[#4fc3d9]"
              />
              <span className="font-serif text-[23px] font-semibold tracking-[-0.03em] text-white">
                JellyFolio
              </span>
            </Link>

            <p className="text-[13px] leading-relaxed text-sky-100/75 max-w-xs">
              Independent collector valuation index for Jellycat plush editions,
              tracking resale medians, retirement premiums, and verified
              transaction history.
            </p>
          </div>

          {/* Explore */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-[15px] font-semibold text-white">Explore</h3>
            <ul className="space-y-2.5 text-[13px]">
              {EXPLORE_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sky-100/75 hover:text-white transition-colors duration-150"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Price tracking */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-[15px] font-semibold text-white">
              Price tracking
            </h3>
            <p className="text-[13px] leading-relaxed text-sky-100/75">
              Market values are calculated from historical online marketplace
              sold listings with outlier filtering and updated regularly. Data
              is provided for informational purposes only.
            </p>
            <Link
              href="/methodology"
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#7fd1e3] hover:text-white transition-colors duration-150"
            >
              <TrendingUp className="h-3.5 w-3.5" />
              Valuation methodology
            </Link>
          </div>

          {/* Legal & support */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-[15px] font-semibold text-white">
              Legal &amp; support
            </h3>
            <ul className="space-y-2.5 text-[13px]">
              <li>
                <Link
                  href="/privacy"
                  className="text-sky-100/75 hover:text-white transition-colors duration-150"
                >
                  Privacy policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="text-sky-100/75 hover:text-white transition-colors duration-150"
                >
                  Terms &amp; disclaimer
                </Link>
              </li>
              <li>
                <a
                  href={buildRemovalMailtoHref()}
                  className="inline-flex items-center gap-1.5 text-sky-100/75 hover:text-white transition-colors duration-150"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[#7fd1e3]" />
                  Image removal / DMCA
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="inline-flex items-center gap-1.5 text-sky-100/75 hover:text-white transition-colors duration-150 break-all"
                >
                  <Mail className="h-3.5 w-3.5 text-[#7fd1e3] flex-shrink-0" />
                  {CONTACT_EMAIL}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-[13px] text-sky-100/60">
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
