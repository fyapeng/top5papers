import papers from "../data/papers.json";
import meta from "../data/meta.json";
import { isNew } from "../lib/flags";

export type Paper = (typeof papers)[number] & Record<string, any>;

export const JOURNALS = [
  { key: "AER", short: "AER", color: "#3b6ea5" },
  { key: "JPE", short: "JPE", color: "#7d5ba6" },
  { key: "QJE", short: "QJE", color: "#ad7a26" },
  { key: "RES", short: "REStud", color: "#2e8070" },
  { key: "ECTA", short: "ECTA", color: "#b0496b" },
];
export const jmap = Object.fromEntries(JOURNALS.map((j) => [j.key, j]));
export const jname = (key: string) => (meta.journals as any)[key]?.name ?? key;
export const jcount = (key: string) => (meta.journals as any)[key]?.count ?? 0;
export const list = papers as Paper[];

const updated = new Date(meta.updated_at.replace(" UTC", "Z").replace(" ", "T"));
const daysAgo = (n: number) => new Date(updated.getTime() - n * 864e5).toISOString().slice(0, 10);
export const w = {
  weekAgo: daysAgo(7),
  recent: daysAgo(45),
  tracked: list.map((p) => p.first_seen).sort()[0] ?? "",   // date of the first run
};
export const ym = (d: string) => { const [y, m] = (d || "").split("-"); return y ? `${y} 年 ${Number(m)} 月` : "日期不详"; };
export const freshCount = list.filter((p) => isNew(p, w)).length;
export const maxCount = Math.max(...JOURNALS.map((j) => jcount(j.key)), 1);

// view 1: newest first, grouped by month of first online appearance
export const months: { label: string; items: Paper[] }[] = [];
for (const p of list) {
  const label = ym(p.online);
  if (months.at(-1)?.label !== label) months.push({ label, items: [] });
  months.at(-1)!.items.push(p);
}

const [sy, sm] = ((meta as any).since ?? "").split("-");
export const since = sy ? `${sy} 年 ${Number(sm)} 月` : "";
export const fmtUpdated = new Intl.DateTimeFormat("zh-CN", { month: "numeric", day: "numeric", timeZone: "Asia/Shanghai" }).format(updated);
