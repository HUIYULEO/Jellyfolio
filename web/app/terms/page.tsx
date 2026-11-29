import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { CONTACT_EMAIL, buildRemovalMailtoHref } from "@/lib/site";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Disclaimer · JellyFolio",
  description:
    "Terms of use, trademark disclaimer, and image removal policy for JellyFolio.",
};

export default function TermsPage() {
  return (
    <main className="flex-1 w-full max-w-3xl mx-auto px-6 py-10 sm:py-14">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-xs font-medium text-warm-700 hover:text-warm-900 transition-colors"
      >
        <ChevronLeft className="h-3.5 w-3.5" />
        Back to Home
      </Link>

      <header className="mt-6 pb-6 border-b border-warm-200">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-warm-600">
          Legal
        </p>
        <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-warm-900">
          Terms of Use &amp; Disclaimer
        </h1>
        <p className="mt-2 text-xs font-mono text-warm-600">
          Last updated: 2026
        </p>
      </header>

      <div className="mt-8 space-y-7 text-sm sm:text-[15px] leading-relaxed text-warm-800">
        <section className="space-y-2">
          <h2 className="font-serif text-xl font-semibold text-warm-900">
            1. Independent Collector Reference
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

        <section className="space-y-2">
          <h2 className="font-serif text-xl font-semibold text-warm-900">
            2. Informational Estimates Only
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

        <section className="space-y-2">
          <h2 className="font-serif text-xl font-semibold text-warm-900">
            3. Reference Images &amp; DMCA / Removal Requests
          </h2>
          <p>
            Reference images are displayed strictly to help collectors identify
            specific plush editions as we transition toward community-submitted
            collector photography. If you are a copyright holder and would like
            an image removed or credited, please contact us at{" "}
            <a
              href={buildRemovalMailtoHref()}
              className="underline underline-offset-2 text-warm-900 hover:text-warm-600"
            >
              {CONTACT_EMAIL}
            </a>{" "}
            and we will respond promptly.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-serif text-xl font-semibold text-warm-900">
            4. Acceptable Use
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
