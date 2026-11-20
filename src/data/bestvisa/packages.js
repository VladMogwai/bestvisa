// One price card instead of several columns: what every package includes is listed once,
// then the packages from cheapest to most expensive, each with only what it adds.
const num = (s) => Number(String(s).replace(/[^\d]/g, '')) || 0;

export function packagePlan(tabs) {
  const common = tabs[0].rows.filter((r) => tabs.every((t) => t.rows.includes(r)));
  const tiers = [...tabs]
    .sort((a, b) => num(a.total) - num(b.total))
    .map((t) => ({ name: t.name, total: t.total, extra: t.rows.filter((r) => !common.includes(r)) }));
  return { common, tiers };
}
