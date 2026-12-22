export const standalonePlans = Object.freeze([
  Object.freeze({
    slug: "branded-client-portal",
    title: "Branded Client Portal",
    icon: "fa-id-card",
    description: "Give your customers a portal with your own logo and colours to see upcoming visits and completed work.",
    benefits: Object.freeze([
      "Show before-and-after photos in your own branded portal.",
      "Share recorded proof of service and download monthly visit PDFs in seconds.",
      "Collect feedback and service requests in one client inbox.",
      "Keep documents and visits behind revocable customer links.",
    ]),
    amountPence: 2900,
    unit: "/ month",
    chooseLabel: "Try plan: Branded Client Portal",
  }),
  Object.freeze({
    slug: "advanced-multi-branch",
    title: "Advanced Multi-branch & Team Management",
    icon: "fa-sitemap",
    description: "Give each additional branch its own manager permissions and schedules, with one overview across teams.",
    benefits: Object.freeze([
      "Compare performance across branches from one dashboard.",
      "Spot missed check-ins and find available cover.",
      "Track labour costs, budgets and reviewed branch margins.",
      "Give each manager access only to their assigned branches.",
    ]),
    amountPence: 3900,
    unit: "/ month per additional branch",
    chooseLabel: "Try plan: Advanced Multi-branch & Team Management",
  }),
]);

export function standaloneCheckoutPath(slug, enabled) {
  if (enabled !== true || !standalonePlans.some(plan => plan.slug === slug)) return null;
  return "/admin/standalone-products?extra=" + encodeURIComponent(slug);
}
