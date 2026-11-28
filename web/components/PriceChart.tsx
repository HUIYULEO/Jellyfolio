"use client";

import { useRef, useState, useEffect } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  ReferenceLine,
  Tooltip,
  ScatterChart,
  Scatter,
} from "recharts";
import type { Sale } from "@/lib/types";
import { formatPrice } from "@/lib/format";

const CHART_HEIGHT = 240;

/** Measure parent width with ResizeObserver — avoids ResponsiveContainer SSR bug. */
function useContainerWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      setWidth(Math.floor(entry.contentRect.width));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return { ref, width };
}

type Point = { date: string; price: number };

export function PriceChart({
  sales,
  median,
}: {
  sales: Sale[];
  median: number | null;
}) {
  const { ref, width } = useContainerWidth();

  if (!sales || sales.length === 0) return null;

  const validSales = sales
    .filter((s) => s.sold_price !== null && s.ended_at)
    .sort(
      (a, b) =>
        new Date(a.ended_at).getTime() - new Date(b.ended_at).getTime(),
    );

  if (validSales.length === 0) return null;

  // Build data points
  const isSparse = validSales.length < 5;
  let data: Point[];
  let title: string;

  if (isSparse) {
    // Show individual sales as-is
    data = validSales.map((s) => ({
      date: new Date(s.ended_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      price: Math.round(s.sold_price as number),
    }));
    title = "Recent prices";
  } else {
    // Bucket into time windows
    const earliest = new Date(validSales[0].ended_at).getTime();
    const latest = new Date(
      validSales[validSales.length - 1].ended_at,
    ).getTime();
    const spanDays = (latest - earliest) / 86_400_000;
    const bucketDays = spanDays > 60 ? 7 : spanDays > 14 ? 3 : 1;

    const buckets: Record<number, number[]> = {};
    const bucketTs: Record<number, number> = {};

    for (const sale of validSales) {
      const t = new Date(sale.ended_at).getTime();
      const idx = Math.floor((t - earliest) / (bucketDays * 86_400_000));
      if (!buckets[idx]) {
        buckets[idx] = [];
        bucketTs[idx] =
          earliest + (idx * bucketDays + bucketDays / 2) * 86_400_000;
      }
      buckets[idx].push(sale.sold_price as number);
    }

    const raw = Object.keys(buckets)
      .map(Number)
      .sort((a, b) => a - b)
      .map((i) => {
        const prices = buckets[i].sort((a, b) => a - b);
        const mid = Math.floor(prices.length / 2);
        const med =
          prices.length % 2 === 0
            ? (prices[mid - 1] + prices[mid]) / 2
            : prices[mid];
        return {
          date: new Date(bucketTs[i]).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          }),
          price: Math.round(med),
        };
      });

    // Smooth with 3-point moving average
    data =
      raw.length >= 3
        ? raw.map((pt, i) => ({
            ...pt,
            price:
              i === 0
                ? Math.round((raw[0].price + raw[1].price) / 2)
                : i === raw.length - 1
                  ? Math.round((raw[i - 1].price + raw[i].price) / 2)
                  : Math.round(
                      (raw[i - 1].price + raw[i].price + raw[i + 1].price) / 3,
                    ),
          }))
        : raw;

    const label =
      bucketDays === 7 ? "7-day" : bucketDays === 3 ? "3-day" : "daily";
    title = `Price trend (${label} median)`;
  }

  if (data.length === 0) return null;

  const chartProps = {
    width: width || 400,
    height: CHART_HEIGHT,
    margin: { top: 5, right: 12, bottom: 5, left: 0 },
  };

  const sharedAxes = (
    <>
      <CartesianGrid stroke="#F9F0E3" strokeDasharray="3 3" />
      <XAxis
        dataKey="date"
        tick={{ fill: "#8C6840", fontSize: 11 }}
        axisLine={{ stroke: "#F9F0E3" }}
        tickLine={false}
      />
      <YAxis
        tickFormatter={(v) => `$${v}`}
        tick={{ fill: "#8C6840", fontSize: 11 }}
        axisLine={{ stroke: "#F9F0E3" }}
        tickLine={false}
        width={48}
      />
    </>
  );

  const tooltipStyle = {
    background: "#FFFDF9",
    border: "1px solid #F9F0E3",
    borderRadius: 12,
    fontSize: 12,
    color: "#3D2E1B",
  };

  const medianLine = median !== null && (
    <ReferenceLine
      y={median}
      stroke="#D4A574"
      strokeDasharray="4 4"
      label={{
        value: `Median ${formatPrice(median)}`,
        position: "insideTopRight",
        fill: "#B8895A",
        fontSize: 10,
      }}
    />
  );

  return (
    <div>
      <h3 className="text-sm font-medium text-warm-900 mb-3">{title}</h3>
      <div
        ref={ref}
        className="rounded-card bg-white border border-warm-200 p-4 overflow-hidden"
      >
        {width > 0 &&
          (isSparse ? (
            <ScatterChart data={data} {...chartProps}>
              {sharedAxes}
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(value) => [formatPrice(value as number), "Sold"]}
              />
              {medianLine}
              <Scatter dataKey="price" fill="#D4A574" r={5} />
            </ScatterChart>
          ) : (
            <AreaChart data={data} {...chartProps}>
              <defs>
                <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#D4A574" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#D4A574" stopOpacity={0} />
                </linearGradient>
              </defs>
              {sharedAxes}
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(value) => [formatPrice(value as number), "Median"]}
                labelFormatter={(label) => `${label}`}
              />
              {medianLine}
              <Area
                type="natural"
                dataKey="price"
                stroke="#D4A574"
                fill="url(#colorPrice)"
                strokeWidth={2}
                isAnimationActive={false}
              />
            </AreaChart>
          ))}
      </div>
    </div>
  );
}
