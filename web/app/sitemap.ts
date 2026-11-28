import type { MetadataRoute } from "next";
import { supabase } from "@/lib/supabase";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://jellyfolio.app";

export const revalidate = 86400; // 1 day

const PAGE_SIZE = 1000;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const allProducts: { sku: string; updated_at: string | null }[] = [];

  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from("products")
      .select("sku, updated_at")
      .order("sku", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);

    if (error || !data || data.length === 0) break;
    allProducts.push(...data);
    if (data.length < PAGE_SIZE) break;
  }

  const productEntries: MetadataRoute.Sitemap = allProducts.map((p) => ({
    url: `${SITE_URL}/product/${p.sku}`,
    lastModified: p.updated_at ?? undefined,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  return [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    ...productEntries,
  ];
}
