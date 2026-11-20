// bestvisa service pages: sections in buying order. Old long texts go below the form but stay on the page (SEO).
const RANK = {
  pricing: 1, passportPricing: 1, pricingTable: 1, visaTypes: 1,
  slot: 2,
  refusal: 3,
  steps: 4,
  socialProof: 5,
  guarantees: 6, comparison: 6, helpCases: 6, discount: 6,
  finalCta: 7,
  questionsCta: 8,
  info: 9, countries: 9, raw: 9,
  faq: 10,
  related: 11,
};

export function orderSections(sections) {
  return sections
    .map((s, i) => ({ s, i, r: RANK[s.kind] ?? 9 }))
    .sort((a, b) => a.r - b.r || a.i - b.i)
    .map((x) => x.s);
}
