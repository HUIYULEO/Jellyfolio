import type { Confidence } from "@/lib/types";

const styles: Record<Confidence, string> = {
  high: "bg-moss-soft text-moss border-moss/25",
  medium: "bg-warm-100 text-warm-700 border-warm-300",
  low: "bg-warm-100 text-warm-700 border-warm-200",
};

const dotStyles: Record<Confidence, string> = {
  high: "bg-moss",
  medium: "bg-warm-500",
  low: "bg-warm-400",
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
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${styles[confidence]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotStyles[confidence]}`} />
      {labels[confidence]}
      {count > 0 && (
        <span className="font-mono opacity-80">· {count} sales</span>
      )}
    </span>
  );
}
