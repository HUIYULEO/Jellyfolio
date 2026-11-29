import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Sparkles } from "lucide-react";
import { getProduct, getValuation, getSales } from "@/lib/queries";
import { ProductImage } from "@/components/ProductImage";
import { PriceHero } from "@/components/PriceHero";
import { StatsRow } from "@/components/StatsRow";
import { ProductSpecs } from "@/components/ProductSpecs";
import { SizeVariants } from "@/components/SizeVariants";
import { RecentSales } from "@/components/RecentSales";
import { PriceChart } from "@/components/PriceChart";
import { RetiredBadge } from "@/components/RetiredBadge";
import { SharePhotoButton } from "@/components/SharePhotoButton";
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
          } recent online market sales.${product.is_retired ? " Retired." : ""}`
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

  const primaryCategory = product.categories?.[0];

  return (
    <main className="flex-1 w-full max-w-4xl mx-auto px-6 py-8 sm:py-10">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center gap-2 text-xs text-warm-700">
        <Link
          href="/"
          className="inline-flex items-center gap-1 hover:text-warm-900 font-medium transition-colors"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Home
        </Link>
        {primaryCategory && (
          <>
            <span className="text-warm-300">/</span>
            <Link
              href={`/search?category=${encodeURIComponent(primaryCategory)}`}
              className="hover:text-warm-900 transition-colors"
            >
              {primaryCategory}
            </Link>
          </>
        )}
        <span className="text-warm-300">/</span>
        <span className="font-mono text-warm-600">{product.sku}</span>
      </div>

      {/* Product Header */}
      <header className="mt-6 rounded-card bg-white border border-warm-200/90 p-5 sm:p-7 card-elevated flex flex-col sm:flex-row gap-6 items-start">
        <div className="flex flex-col items-center gap-2.5 flex-shrink-0 self-center sm:self-start">
          <div className="relative w-32 h-32 sm:w-40 sm:h-40 rounded-[16px] bg-warm-100/90 border border-warm-200/70 overflow-hidden">
            <ProductImage
              src={product.image_url}
              alt={product.name}
              sizes="(min-width: 640px) 160px, 128px"
              className="object-contain p-3"
              priority
            />
          </div>
          <SharePhotoButton
            sku={product.sku}
            name={product.name}
            hasPhoto={Boolean(product.image_url)}
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 mb-2.5">
            <span className="font-mono text-[11px] uppercase tracking-wider bg-warm-100 text-warm-700 border border-warm-200 px-2.5 py-0.5 rounded-full">
              SKU · {product.sku}
            </span>
            {product.is_retired && <RetiredBadge />}
            {primaryCategory && (
              <Link
                href={`/search?category=${encodeURIComponent(primaryCategory)}`}
                className="text-[11px] font-medium bg-warm-100 hover:bg-warm-200/70 text-warm-700 px-2.5 py-0.5 rounded-full transition-colors"
              >
                {primaryCategory}
              </Link>
            )}
          </div>

          <h1 className="font-serif text-2xl sm:text-3xl font-semibold tracking-tight text-warm-900 leading-tight">
            {product.name}
          </h1>

          {(product.size || product.dimensions) && (
            <p className="mt-2 text-sm text-warm-700">
              {product.size}
              {product.size && product.dimensions ? " · " : ""}
              {product.dimensions}
            </p>
          )}

          {product.description && (
            <p className="mt-3 text-sm text-warm-700/90 leading-relaxed line-clamp-3">
              {product.description}
            </p>
          )}
        </div>
      </header>

      {/* Valuation Section */}
      {valuation && valuation.median_price !== null ? (
        <>
          <section className="mt-6">
            <PriceHero valuation={valuation} />
          </section>

          <section className="mt-4">
            <StatsRow valuation={valuation} product={product} />
          </section>

          <section className="mt-8">
            <PriceChart sales={sales} median={valuation.median_price} />
          </section>
        </>
      ) : (
        <section className="mt-6 rounded-card bg-warm-100/80 border border-warm-200 px-6 py-10 text-center">
          <p className="font-serif text-lg text-warm-900">
            No valuation data yet
          </p>
          <p className="mt-1.5 text-sm text-warm-700 max-w-md mx-auto">
            We haven&apos;t tracked enough recent verified online market sales for this
            edition yet. Check back soon as our index expands.
          </p>
        </section>
      )}

      {/* Specs & Variants */}
      <div className="mt-8 grid grid-cols-1 gap-8">
        <section>
          <ProductSpecs product={product} />
        </section>

        {valuation && valuation.variants?.length > 0 && (
          <section>
            <SizeVariants variants={valuation.variants} currentSku={sku} />
          </section>
        )}

        <section>
          <RecentSales sales={sales.slice(0, 10)} />
        </section>
      </div>

      {/* App Waitlist CTA */}
      <section className="mt-14">
        <div className="relative overflow-hidden rounded-[24px] bg-warm-900 text-warm-50 px-7 py-10 sm:px-10 text-center shadow-lg">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[10px] font-mono uppercase tracking-widest text-warm-300 mb-3">
            <Sparkles className="h-3 w-3 text-warm-400" />
            JellyFolio iOS
          </span>
          <h2 className="font-serif text-xl sm:text-2xl font-semibold text-warm-50">
            Track this plush in your collection
          </h2>
          <p className="mt-2 text-warm-300/90 text-sm max-w-md mx-auto">
            Get retirement alerts and automatic portfolio value updates when the
            iOS app launches.
          </p>
          <div className="mt-6 max-w-md mx-auto">
            <WaitlistForm source="product_detail_cta" variant="dark" />
          </div>
        </div>
      </section>
    </main>
  );
}
