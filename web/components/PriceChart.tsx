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

  const isSparse = validSales.length < 5;
  let data: Point[];
  let title: string;

  if (isSparse) {
    data = validSales.map((s) => ({
      date: new Date(s.ended_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      price: Math.round(s.sold_price as number),
    }));
    title = "Recent sold prices";
  } else {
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
    margin: { top: 8, right: 12, bottom: 5, left: 0 },
  };

  const sharedAxes = (
    <>
      <CartesianGrid stroke="#DCE8EC" strokeDasharray="3 3" vertical={false} />
      <XAxis
        dataKey="date"
        tick={{ fill: "#46606E", fontSize: 12 }}
        axisLine={{ stroke: "#DCE8EC" }}
        tickLine={false}
      />
      <YAxis
        tickFormatter={(v) => `$${v}`}
        tick={{ fill: "#46606E", fontSize: 12 }}
        axisLine={{ stroke: "#DCE8EC" }}
        tickLine={false}
        width={48}
      />
    </>
  );

  const tooltipStyle = {
    background: "#FFFFFF",
    border: "1px solid #DCE8EC",
    borderRadius: 12,
    fontSize: 13,
    color: "#142936",
    boxShadow: "0 8px 20px -8px rgba(20, 41, 54, 0.14)",
  };

  const medianLine = median !== null && (
    <ReferenceLine
      y={median}
      stroke="#0A687D"
      strokeDasharray="4 4"
      label={{
        value: `Median ${formatPrice(median)}`,
        position: "insideTopRight",
        fill: "#0A687D",
        fontSize: 12,
      }}
    />
  );

  return (
    <div>
      <h2 className="font-serif text-2xl font-semibold tracking-[-0.02em] text-warm-900 mb-4">
        {title}
      </h2>
      <div
        ref={ref}
        className="rounded-2xl bg-white border border-warm-200 p-5 overflow-hidden card-elevated"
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
              <Scatter dataKey="price" fill="#0E839C" r={5} />
            </ScatterChart>
          ) : (
            <AreaChart data={data} {...chartProps}>
              <defs>
                <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0E839C" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#0E839C" stopOpacity={0} />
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
                stroke="#0E839C"
                fill="url(#colorPrice)"
                strokeWidth={2.25}
                isAnimationActive={false}
              />
            </AreaChart>
          ))}
      </div>
    </div>
  );
}
