/**
 * 共享格式化工具. 所有价格/日期展示都走这里, 避免精度与风格漂移.
 */

/**
 * 格式化美元金额. 默认四舍五入到整数 ($42), 传 decimals=2 得到 $42.50.
 * null / undefined 返回 "—", 保持卡片布局稳定.
 */
export function formatPrice(
  value: number | null | undefined,
  decimals = 0,
): string {
  if (value === null || value === undefined) return "—";
  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

/**
 * 把 ISO 日期字符串格式化成 "Apr 12" 的短格式, 用于成交记录等紧凑列表.
 */
export function formatShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}
