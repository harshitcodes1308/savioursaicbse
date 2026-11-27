export type Plan = 'free' | 'pro';

// Pro (₹99 one-time) and the Sidekick Bundle (₹299 one-time) both map to 'pro'.
export const PLAN_FEATURES: Record<string, Plan[]> = {
  smartPlanner:     ['free', 'pro'],
  competencyTest:   ['pro'],
  customiseTest:    ['pro'],
  flipTheQuestion:  ['pro'],
  focusMode:        ['pro'],
  todoList:         ['free', 'pro'],
  chronoScroll:     ['pro'],
  numericalMastery: ['pro'],
  dateBattleArena:  ['pro'],
  ebooks:           [], // Per-book (₹49) or ₹299 bundle; see src/lib/ebook-access.ts.
};

export function canAccess(feature: string, plan: Plan): boolean {
  const allowed = PLAN_FEATURES[feature];
  if (!allowed) return false;
  return allowed.includes(plan);
}

export function getUserPlan(isPaid: boolean, planType?: string): Plan {
  if (planType === 'PRO' || planType === 'BUNDLE') return 'pro';
  if (isPaid) return 'pro'; // grandfathered
  return 'free';
}
