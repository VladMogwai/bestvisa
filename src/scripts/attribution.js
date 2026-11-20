// Marks form leads from the new bestvisa.ru so amoCRM can tell them from other channels.
export function attribution(site) {
  return site === 'bestvisa' ? { site: 'bestvisa.ru', channel: 'form' } : {};
}
