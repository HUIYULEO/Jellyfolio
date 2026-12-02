import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { getProduct, getValuation, getSales } from "@/lib/queries";
import { PriceHero } from "@/components/PriceHero";
import { StatsRow } from "@/components/StatsRow";
import { ProductSpecs } from "@/components/ProductSpecs";
import { SizeVariants } from "@/components/SizeVariants";
import { RecentSales } from "@/components/RecentSales";
import { PriceChart } from "@/components/PriceChart";
import { ProductImage } from "@/components/ProductImage";
import { SharePhotoButton } from "@/components/SharePhotoButton";
import { WaitlistForm } from "@/components/WaitlistForm";
import type { Metadata } from "next";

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
    if (!product) return { title: "Product not found | JellyFolio" };
    const valuation = await getValuation(sku).catch(() => null);
    const priceText =
      valuation?.median_price !== null && valuation?.median_price !== undefined
        ? `$${Math.round(valuation.median_price)}`
        : null;
    return {
      title: `${product.name} resale value | JellyFolio`,
      description: priceText
        ? `${product.name} resale value: ${priceText}. Based on ${
            valuation?.sale_count ?? 0
          } verified historical sales.${product.is_retired ? " Retired edition." : ""}`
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
  const hasValuation = valuation && valuation.median_price !== null;

  return (
    <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-8 sm:py-10">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-[13px] text-warm-700"
      >
        <Link
          href="/"
          className="inline-flex items-center gap-1 hover:text-warm-900 font-medium transition-colors duration-150"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Home
        </Link>
        {primaryCategory && (
          <>
            <span className="text-warm-300">/</span>
            <Link
              href={`/search?category=${encodeURIComponent(primaryCategory)}`}
              className="hover:text-warm-900 transition-colors duration-150"
            >
              {primaryCategory}
            </Link>
          </>
        )}
        <span className="text-warm-300">/</span>
        <span className="text-warm-700 tabular-nums">{product.sku}</span>
      </nav>

      {/* Asymmetric 2-Column Exhibition Dossier: Photo Plate Left + Title & Live Valuation Right */}
      <header className="mt-6 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-5 flex flex-col items-center gap-3">
          <div className="relative w-full aspect-square rounded-2xl bg-white border border-warm-200 overflow-hidden card-elevated">
            <ProductImage
              src={product.image_url}
              alt={product.name}
              sizes="(min-width: 768px) 38vw, 90vw"
              className="object-contain p-6"
              priority
            />
          </div>
          <SharePhotoButton
            sku={product.sku}
            name={product.name}
            hasPhoto={Boolean(product.image_url)}
          />
        </div>

        <div className="md:col-span-7 flex flex-col justify-between gap-6">
          <div>
            <h1
              className="font-serif font-semibold tracking-[-0.03em] text-warm-900 leading-[1.06]"
              style={{ fontSize: "clamp(1.9rem, 3.8vw, 2.75rem)" }}
            >
              {product.name}
            </h1>

            <p className="mt-2.5 text-[15px] text-warm-700 tabular-nums">
              SKU {product.sku}
              {product.size ? ` · ${product.size}` : ""}
              {product.dimensions ? ` (${product.dimensions})` : ""}
              {product.is_retired ? (
                <span className="text-coral font-semibold"> · Retired</span>
              ) : (
                <span className="text-moss font-semibold"> · Active</span>
              )}
            </p>

            {product.description && (
              <p className="mt-3 text-[15px] text-warm-700 leading-relaxed max-w-[65ch]">
                {product.description}
              </p>
            )}
          </div>

          {hasValuation ? (
            <PriceHero valuation={valuation} />
          ) : (
            <div className="rounded-2xl bg-warm-100 border border-warm-200 px-6 py-7">
              <h2 className="font-serif text-2xl font-semibold text-warm-900">
                No valuation data yet
              </h2>
              <p className="mt-1.5 text-[15px] text-warm-700">
                We haven&apos;t tracked enough recent verified sales for this
                edition yet. Check back as our index expands.
              </p>
            </div>
          )}
        </div>
      </header>

      {/* Metrics Bar & Price Trend */}
      {hasValuation && (
        <>
          <section className="mt-8">
            <StatsRow valuation={valuation} product={product} />
          </section>

          <section className="mt-10">
            <PriceChart sales={sales} median={valuation.median_price} />
          </section>
        </>
      )}

      {/* Specs, Variants & Recent Sales */}
      <div className="mt-10 space-y-10">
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
      <section className="mt-16">
        <div className="relative overflow-hidden rounded-3xl bg-ocean-cta text-white px-7 py-10 sm:px-10 text-center shadow-lg">
          <h2 className="font-serif text-2xl font-semibold tracking-[-0.02em] text-white">
            Track this plush in your collection
          </h2>
          <p className="mt-2 text-sky-100/90 text-[15px] max-w-md mx-auto">
            Get retirement alerts and automatic portfolio value updates when
            JellyFolio for iOS launches.
          </p>
          <div className="mt-6 max-w-md mx-auto">
            <WaitlistForm source="product_detail_cta" variant="dark" />
          </div>
        </div>
      </section>
    </main>
  );
}
