import type { Confidence } from "@/lib/types";

const lightStyles: Record<Confidence, string> = {
  high: "text-moss",
  medium: "text-warm-600",
  low: "text-warm-700",
};

const darkStyles: Record<Confidence, string> = {
  high: "text-emerald-300",
  medium: "text-[#d4ac63]",
  low: "text-warm-300",
};

const labels: Record<Confidence, string> = {
  high: "High confidence",
  medium: "Medium confidence",
  low: "Low confidence",
};

export function ConfidenceBadge({
  confidence,
  saleCount,
  variant = "light",
}: {
  confidence: Confidence;
  saleCount: number | null;
  variant?: "light" | "dark";
}) {
  const count = saleCount ?? 0;
  const styles = variant === "dark" ? darkStyles : lightStyles;

  return (
    <span className={`font-semibold tabular-nums ${styles[confidence]}`}>
      {labels[confidence]}
      {count > 0 ? ` (${count} sales)` : ""}
    </span>
  );
}
