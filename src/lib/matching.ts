export type MatchRequest = {
  country: string;
  city: string;
  serviceType: string;
  contentContext: string;
  projectType: string;
};

export type AdCandidate = {
  targetCountry: string;
  targetCity: string;
  serviceType: string;
  contentContexts: string[];
  projectTypes: string[];
  budgetPriority: number;
  ctr: number;
  leadRate: number;
  exposurePenalty: number;
};

export function scoreAdCandidate(input: { request: MatchRequest; ad: AdCandidate }): number {
  const { request, ad } = input;
  let score = 0;

  if (ad.targetCountry === request.country) score += 20;
  if (ad.targetCity === request.city) score += 30;
  if (ad.serviceType === request.serviceType) score += 25;
  if (ad.contentContexts.includes(request.contentContext)) score += 25;
  if (ad.projectTypes.includes(request.projectType)) score += 10;

  score += Math.min(Math.max(ad.budgetPriority, 0), 10) * 2;
  score += Math.min(Math.max(ad.ctr, 0) * 200, 10);
  score += Math.min(Math.max(ad.leadRate, 0) * 250, 10);
  score -= Math.max(ad.exposurePenalty, 0);

  return Math.round(score);
}
