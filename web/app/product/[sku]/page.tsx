import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { getProduct, getValuation, getSales } from "@/lib/queries";
import { PriceHero } from "@/components/PriceHero";
import { StatsRow } from "@/components/StatsRow";
import { ProductSpecs } from "@/components/ProductSpecs";
import { SizeVariants } from "@/components/SizeVariants";
import { RecentSales } from "@/components/RecentSales";
import { PriceChart } from "@/components/PriceChart";
import { RetiredBadge } from "@/components/RetiredBadge";
import { WaitlistForm } from "@/components/WaitlistForm";
import type { Metadata } from "next";

// Refresh hourly; valuation only changes after the daily ingest job.
export const revalidate = 3600;

type Params = Promise<{ sku: string }>;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { sku } = await params;
  try {
    const product = await getProduct(sku);
    if (!product) return { title: "Product not found · JellyFolio" };
    const valuation = await getValuation(sku).catch(() => null);
    const priceText =
      valuation?.median_price !== null && valuation?.median_price !== undefined
        ? `$${Math.round(valuation.median_price)}`
        : null;
    return {
      title: `${product.name} value & price · JellyFolio`,
      description: priceText
        ? `${product.name} market value: ${priceText}. Based on ${
            valuation?.sale_count ?? 0
          } recent eBay sales.${product.is_retired ? " Retired." : ""}`
        : `${product.name} on JellyFolio.`,
    };
  } catch {
    return { title: "JellyFolio" };
  }
}

export default async function ProductPage({ params }: { params: Params }) {
  const { sku } = await params;

  const [product, valuation, sales] = await Promise.all([
    getProduct(sku),
    getValuation(sku).catch(() => null),
    getSales(sku, 20).catch(() => []),
  ]);

  if (!product) notFound();

  return (
    <main className="flex-1 w-full max-w-3xl mx-auto px-6 py-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-warm-700 hover:text-warm-900 transition-colors"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to search
      </Link>

      {/* Header: image + name */}
      <header className="mt-6 flex gap-5 items-start">
        <div className="relative w-24 h-24 sm:w-32 sm:h-32 flex-shrink-0 rounded-card bg-warm-100 overflow-hidden">
          {product.image_url ? (
            <Image
              src={product.image_url}
              alt={product.name}
              fill
              sizes="(min-width: 640px) 128px, 96px"
              className="object-cover"
              priority
            />
          ) : null}
        </div>
        <div className="min-w-0 pt-1">
          <h1 className="text-xl sm:text-2xl font-medium text-warm-900">
            {product.name}
          </h1>
          {product.dimensions && (
            <p className="mt-1 text-sm text-warm-700">{product.dimensions}</p>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {product.is_retired && <RetiredBadge />}
            {product.categories?.[0] && (
              <span className="text-[10px] uppercase tracking-wide bg-warm-200 text-warm-700 px-2 py-0.5 rounded-badge">
                {product.categories[0]}
              </span>
            )}
          </div>
        </div>
      </header>

      {valuation ? (
        <>
          <section className="mt-8">
            <PriceHero valuation={valuation} />
          </section>

          <section className="mt-6">
            <StatsRow valuation={valuation} product={product} />
          </section>

          <section className="mt-8">
            <PriceChart sales={sales} median={valuation.median_price} />
          </section>
        </>
      ) : (
        <section className="mt-8 rounded-card bg-warm-100 px-6 py-8 text-center text-warm-700 text-sm">
          No valuation data for this product yet.
        </section>
      )}

      <section className="mt-8">
        <ProductSpecs product={product} />
      </section>

      {valuation && valuation.variants?.length > 0 && (
        <section className="mt-8">
          <SizeVariants variants={valuation.variants} currentSku={sku} />
        </section>
      )}

      <section className="mt-8">
        <RecentSales sales={sales.slice(0, 10)} />
      </section>

      <section className="mt-12">
        <div className="rounded-card bg-warm-100 p-8 text-center">
          <h2 className="text-lg font-medium text-warm-900">
            Track this in your collection
          </h2>
          <p className="mt-2 text-warm-700 text-sm">
            Get retirement alerts and portfolio value updates in the iOS app.
          </p>
          <div className="mt-4 max-w-sm mx-auto">
            <WaitlistForm source="product_detail_cta" />
          </div>
        </div>
      </section>
    </main>
  );
}
