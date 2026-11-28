import type { Confidence } from "@/lib/types";

const styles: Record<Confidence, string> = {
  high: "bg-moss/10 text-moss",
  medium: "bg-warm-500/15 text-warm-600",
  low: "bg-warm-200 text-warm-700",
};

const labels: Record<Confidence, string> = {
  high: "High confidence",
  medium: "Medium confidence",
  low: "Low confidence",
};

export function ConfidenceBadge({
  confidence,
  saleCount,
}: {
  confidence: Confidence;
  saleCount: number | null;
}) {
  const count = saleCount ?? 0;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-badge px-3 py-1 text-xs font-medium ${styles[confidence]}`}
    >
      {labels[confidence]}
      {count > 0 && <span className="opacity-70">· {count} sales</span>}
    </span>
  );
}
