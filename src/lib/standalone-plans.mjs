export const standalonePlans = Object.freeze([
  Object.freeze({
    slug: "branded-client-portal",
    title: "Branded Client Portal",
    icon: "fa-id-card",
    description: "Give your customers a portal with your own logo and colours to see upcoming visits and completed work.",
    amountPence: 2900,
    unit: "/ month",
    chooseLabel: "Try plan: Branded Client Portal",
  }),
  Object.freeze({
    slug: "advanced-multi-branch",
    title: "Advanced Multi-branch & Team Management",
    icon: "fa-sitemap",
    description: "Give each additional branch its own manager permissions and schedules, with one overview across teams.",
    amountPence: 3900,
    unit: "/ month per additional branch",
    chooseLabel: "Try plan: Advanced Multi-branch & Team Management",
  }),
]);

export function standaloneCheckoutPath(slug, enabled) {
  if (enabled !== true || !standalonePlans.some(plan => plan.slug === slug)) return null;
  return "/admin/standalone-products?extra=" + encodeURIComponent(slug);
}
