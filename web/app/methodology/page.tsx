import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Valuation methodology | JellyFolio",
  description:
    "How JellyFolio calculates Jellycat secondary market values, filters outliers, and assigns confidence scores.",
};

export default function MethodologyPage() {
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
          How JellyFolio valuations work
        </h1>
        <p className="mt-3 text-[15px] text-warm-700 leading-relaxed max-w-[65ch]">
          Every market estimate on JellyFolio is derived from completed
          secondary-market sales rather than asking prices, giving collectors a
          grounded view of real transaction value.
        </p>
      </header>

      <div className="mt-8 space-y-9 text-[15px] leading-relaxed text-warm-800 max-w-[65ch]">
        <section className="space-y-3">
          <h2 className="font-serif text-2xl font-semibold tracking-[-0.02em] text-warm-900">
            Rolling 90-day medians
          </h2>
          <p>
            For each SKU, we aggregate verified completed sales across a rolling
            90-day window and report the{" "}
            <strong className="font-semibold text-warm-900">
              median sold price
            </strong>{" "}
            as the headline market value. Medians resist distortion from
            unusually cheap damaged listings or speculative high bids.
          </p>
          <p>
            Where New With Tags (NWT) sales exist, we also compute a separate
            NWT median anchored to the latest tracked sale window so collectors
            can compare mint-condition premiums against overall resale pricing.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-2xl font-semibold tracking-[-0.02em] text-warm-900">
            Automatic outlier filtering
          </h2>
          <p>
            Secondary-market listings occasionally include multi-item bundles,
            mismatched sizes, or mispriced anomalies. When a SKU has at least 4
            recent transactions, we apply an Interquartile Range (IQR) filter
            retaining sales within [Q1 - 1.5 x IQR, Q3 + 1.5 x IQR] before
            calculating snapshot statistics.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-2xl font-semibold tracking-[-0.02em] text-warm-900">
            Sample-based confidence ratings
          </h2>
          <p>
            Liquidity varies widely between flagship designs and scarce retired
            editions. Each valuation displays a confidence tier based on matched
            90-day sales volume:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 rounded-2xl bg-white border border-warm-200 divide-y sm:divide-y-0 sm:divide-x divide-warm-200 card-elevated">
            <div className="p-4">
              <p className="text-[15px] font-semibold text-moss">
                High confidence
              </p>
              <p className="mt-1 text-[13px] text-warm-700">
                10 or more matched sales in the 90-day window.
              </p>
            </div>
            <div className="p-4">
              <p className="text-[15px] font-semibold text-warm-500">
                Medium confidence
              </p>
              <p className="mt-1 text-[13px] text-warm-700">
                5 to 9 matched sales in the 90-day window.
              </p>
            </div>
            <div className="p-4">
              <p className="text-[15px] font-semibold text-coral">
                Low confidence
              </p>
              <p className="mt-1 text-[13px] text-warm-700">
                Fewer than 5 matched sales; treat as directional only.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-2xl font-semibold tracking-[-0.02em] text-warm-900">
            Retail comparison and informational notice
          </h2>
          <p>
            When an original retail price is recorded for a product, we compute
            the percentage change between the current 90-day median and original
            retail price to highlight appreciation or retirement premiums.
          </p>
          <p className="text-warm-700">
            All figures are historical estimates provided strictly for
            informational and collector reference purposes. Actual sale prices
            depend on tag condition, fur quality, regional demand, and timing.
          </p>
        </section>
      </div>
    </main>
  );
}
