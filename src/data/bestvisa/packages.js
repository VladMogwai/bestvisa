// Packages as one comparison table: columns are packages from cheapest to most expensive,
// rows are services (each listed once), a check where the package includes the service.
const num = (s) => Number(String(s).replace(/[^\d]/g, '')) || 0;

export function packageTable(tabs) {
  const cols = [...tabs].sort((a, b) => num(a.total) - num(b.total));
  const labels = [];
  for (const t of cols) for (const r of t.rows) if (!labels.includes(r)) labels.push(r);
  // services every package has come first, then the ones that make a package more expensive
  const everyone = (r) => cols.every((t) => t.rows.includes(r));
  labels.sort((a, b) => Number(everyone(b)) - Number(everyone(a)));
  const rows = labels.map((label) => ({ label, has: cols.map((t) => t.rows.includes(label)) }));
  // "fees are paid separately" is a minus, not a feature: merge it with "we pay all fees" into one row
  const extraFees = rows.findIndex((r) => /^Сборы оплачиваются (дополнительно|отдельно)/i.test(r.label));
  const paidFees = rows.findIndex((r) => /^Оплачиваем (все )?сбор/i.test(r.label));
  if (extraFees >= 0 && paidFees >= 0) {
    const merged = {
      label: 'Консульский и сервисный сборы',
      has: cols.map((_, i) => (rows[paidFees].has[i] ? true : rows[extraFees].has[i] ? 'отдельно' : false)),
    };
    rows.splice(Math.max(extraFees, paidFees), 1);
    rows.splice(Math.min(extraFees, paidFees), 1, merged);
  }
  return { cols: cols.map((t) => ({ name: t.name, total: t.total })), rows };
}
