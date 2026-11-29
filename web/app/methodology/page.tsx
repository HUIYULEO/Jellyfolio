import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Valuation Methodology · JellyFolio",
  description:
    "How JellyFolio calculates Jellycat secondary market values, filters outliers, and assigns confidence scores.",
};

export default function MethodologyPage() {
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
          Methodology
        </p>
        <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-warm-900">
          How JellyFolio Valuations Work
        </h1>
        <p className="mt-3 text-sm sm:text-base text-warm-700 leading-relaxed">
          Every market estimate on JellyFolio is derived from completed
          secondary-market sales rather than asking prices, giving collectors a
          grounded view of real transaction value.
        </p>
      </header>

      <div className="mt-8 space-y-8 text-sm sm:text-[15px] leading-relaxed text-warm-800">
        <section className="space-y-2.5">
          <h2 className="font-serif text-xl font-semibold text-warm-900">
            1. 90-Day Rolling Median
          </h2>
          <p>
            For each SKU, we aggregate verified completed sales across a
            rolling 90-day window and report the{" "}
            <strong className="font-semibold text-warm-900">
              median sold price
            </strong>{" "}
            as the headline market value. Medians are more resilient than simple
            averages against unusually cheap damaged listings or speculative
            high bids.
          </p>
          <p>
            Where New With Tags (NWT) sales exist, we also surface a separate
            NWT median anchored to the most recent tracked sale window so
            collectors can compare mint-condition premiums against overall
            resale pricing.
          </p>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-serif text-xl font-semibold text-warm-900">
            2. IQR Outlier Filtering
          </h2>
          <p>
            Secondary-market listings occasionally contain multi-item bundles,
            mismatched sizes, or mispriced anomalies. When a SKU has at least 4
            recent transactions, we apply an Interquartile Range (IQR) filter
            retaining sales within{" "}
            <span className="font-mono text-xs bg-warm-100 border border-warm-200 px-1.5 py-0.5 rounded">
              [Q1 − 1.5 × IQR, Q3 + 1.5 × IQR]
            </span>{" "}
            before computing snapshot statistics.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-warm-900">
            3. Confidence Ratings
          </h2>
          <p>
            Liquidity varies widely between flagship designs and scarce retired
            editions. Each valuation displays a sample-based confidence tier:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div className="rounded-2xl bg-white border border-warm-200 p-4">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-moss">
                High Confidence
              </p>
              <p className="mt-1 text-xs text-warm-700">
                10 or more matched sales in the 90-day window.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-warm-200 p-4">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-warm-600">
                Medium Confidence
              </p>
              <p className="mt-1 text-xs text-warm-700">
                5 to 9 matched sales in the 90-day window.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-warm-200 p-4">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-coral">
                Low Confidence
              </p>
              <p className="mt-1 text-xs text-warm-700">
                Fewer than 5 matched sales; treat as directional only.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-2.5">
          <h2 className="font-serif text-xl font-semibold text-warm-900">
            4. Retail Comparison &amp; Disclaimer
          </h2>
          <p>
            When an original retail price is recorded for a product, we compute
            the percentage change between the current 90-day median and original
            retail price to highlight appreciation or retirement premiums.
          </p>
          <p className="text-warm-700">
            All figures are historical estimates provided strictly for
            informational and collector reference purposes. Actual sale prices
            depend on tag condition, fur quality, regional demand, and buyer
            timing.
          </p>
        </section>
      </div>
    </main>
  );
}
