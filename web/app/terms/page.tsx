import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { CONTACT_EMAIL, buildRemovalMailtoHref } from "@/lib/site";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & disclaimer | JellyFolio",
  description:
    "Terms of use, trademark disclaimer, and image removal policy for JellyFolio.",
};

export default function TermsPage() {
  return (
    <main className="flex-1 w-full max-w-3xl mx-auto px-6 py-10 sm:py-14">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-[13px] font-medium text-warm-700 hover:text-warm-900 transition-colors duration-150"
      >
        <ChevronLeft className="h-3.5 w-3.5" />
        Back to home
      </Link>

      <header className="mt-6 pb-6 border-b border-warm-200">
        <h1
          className="font-serif font-semibold tracking-[-0.03em] text-warm-900 leading-[1.08]"
          style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}
        >
          Terms of use &amp; disclaimer
        </h1>
        <p className="mt-2 text-[13px] text-warm-700">Last updated 2026</p>
      </header>

      <div className="mt-8 space-y-8 text-[15px] leading-relaxed text-warm-800 max-w-[65ch]">
        <section className="space-y-2.5">
          <h2 className="font-serif text-2xl font-semibold tracking-[-0.02em] text-warm-900">
            Independent collector reference
          </h2>
          <p>
            JellyFolio is an independent collector reference and secondary
            market tracking tool. JellyFolio is{" "}
            <strong className="font-semibold text-warm-900">
              not affiliated with, endorsed by, or sponsored by Jellycat Limited
            </strong>{" "}
            or any online marketplace. All product names, SKUs, logos, and
            trademarks are the property of their respective owners and are used
            solely for identification purposes.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-serif text-2xl font-semibold tracking-[-0.02em] text-warm-900">
            Informational estimates only
          </h2>
          <p>
            Market valuations, price ranges, appreciation percentages, and sales
            histories displayed on JellyFolio are calculated from publicly
            available historical sold listings for informational purposes only.
            They do not constitute financial, investment, tax, or formal
            appraisal advice, and we make no guarantee regarding accuracy,
            completeness, or future resale value.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-serif text-2xl font-semibold tracking-[-0.02em] text-warm-900">
            Reference images and removal requests
          </h2>
          <p>
            Reference images are displayed strictly to help collectors identify
            specific plush editions as we transition toward community-submitted
            collector photography. If you are a copyright holder and would like
            an image removed or credited, please contact us at{" "}
            <a
              href={buildRemovalMailtoHref()}
              className="underline underline-offset-4 text-warm-900 hover:text-warm-500"
            >
              {CONTACT_EMAIL}
            </a>{" "}
            and we will respond promptly.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-serif text-2xl font-semibold tracking-[-0.02em] text-warm-900">
            Acceptable use
          </h2>
          <p>
            You agree to use JellyFolio lawfully and not attempt to disrupt site
            availability, bypass rate or access controls, or misrepresent
            JellyFolio data as official brand pricing or authentication.
          </p>
        </section>
      </div>
    </main>
  );
}
