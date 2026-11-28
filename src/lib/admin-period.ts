// Admin analytics are always all-time: there is no separate reporting boundary.
export type RevenueRange = "today" | "week" | "month" | "total" | "custom";
export type RevenuePeriod = {
  range: RevenueRange;
  label: string;
  start: string | null;
  end: string | null;
  from: string;
  to: string;
  days: number;
  lastDay: string;
};

/** Number of IST days from `firstDate` (YYYY-MM-DD) through today, inclusive. */
export function daysSince(firstDate?: string, now = new Date()) {
  if (!firstDate) return 1;
  const first = new Date(`${firstDate}T00:00:00+05:30`);
  const today = new Date(`${new Date(now.getTime() + 330 * 60_000).toISOString().slice(0, 10)}T00:00:00+05:30`);
  return Math.max(1, Math.floor((today.getTime() - first.getTime()) / 86400_000) + 1);
}

const istDate = (date: Date) => new Date(date.getTime() + 330 * 60_000).toISOString().slice(0, 10);
const validDate = (value?: string) => /^\d{4}-\d{2}-\d{2}$/.test(value ?? "") ? value! : null;
const startOfIstDay = (value: string) => new Date(`${value}T00:00:00+05:30`);
const addDays = (value: string, days: number) => istDate(new Date(startOfIstDay(value).getTime() + days * 86400_000));
const labelDate = (value: string) => startOfIstDay(value).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" });

export function parseRevenuePeriod(params: { range?: string; from?: string; to?: string }, now = new Date()): RevenuePeriod {
  const range: RevenueRange = ["today", "week", "month", "total", "custom"].includes(params.range ?? "") ? params.range as RevenueRange : "today";
  const today = istDate(now);
  let from = today;
  let to = today;
  let label = `Today · ${labelDate(today)}`;

  if (range === "week") {
    from = addDays(today, -6);
    label = "Last 7 days";
  } else if (range === "month") {
    from = `${today.slice(0, 7)}-01`;
    label = startOfIstDay(from).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", month: "long", year: "numeric" });
  } else if (range === "total") {
    from = "";
    label = "All-time revenue";
  } else if (range === "custom") {
    from = validDate(params.from) ?? today;
    to = validDate(params.to) ?? today;
    if (to > today) to = today;
    if (from > to) from = to;
    label = from === to ? labelDate(from) : `${labelDate(from)} – ${labelDate(to)}`;
  }

  const start = from ? startOfIstDay(from).toISOString() : null;
  const end = addDays(to, 1);
  const days = from ? Math.max(1, Math.floor((startOfIstDay(to).getTime() - startOfIstDay(from).getTime()) / 86400_000) + 1) : 1;
  return { range, label, start, end: startOfIstDay(end).toISOString(), from, to, days, lastDay: to };
}
