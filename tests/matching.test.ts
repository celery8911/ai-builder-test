import { describe, expect, it } from "vitest";
import { scoreAdCandidate, type AdCandidate, type MatchRequest } from "../src/lib/matching";

const request: MatchRequest = {
  country: "Canada",
  city: "Vancouver",
  serviceType: "Construction Build",
  contentContext: "Construction Cost",
  projectType: "Single Family"
};

const neutralAd: AdCandidate = {
  targetCountry: "United States",
  targetCity: "Seattle",
  serviceType: "Mortgage Service",
  contentContexts: ["Loan"],
  projectTypes: ["Condo"],
  budgetPriority: 0,
  ctr: 0,
  leadRate: 0,
  exposurePenalty: 0
};

describe("ad matching score", () => {
  it("scores exact city, service, context, and project matches higher", () => {
    const exact = scoreAdCandidate({
      request,
      ad: {
        targetCountry: "Canada",
        targetCity: "Vancouver",
        serviceType: "Construction Build",
        contentContexts: ["Construction Cost"],
        projectTypes: ["Single Family"],
        budgetPriority: 8,
        ctr: 0.05,
        leadRate: 0.02,
        exposurePenalty: 0
      }
    });

    const broad = scoreAdCandidate({
      request,
      ad: {
        targetCountry: "Canada",
        targetCity: "Toronto",
        serviceType: "Mortgage Service",
        contentContexts: ["Loan"],
        projectTypes: ["Condo"],
        budgetPriority: 3,
        ctr: 0.01,
        leadRate: 0.01,
        exposurePenalty: 5
      }
    });

    expect(exact).toBeGreaterThan(broad);
    expect(exact).toBeGreaterThanOrEqual(120);
  });

  it("clamps budget priority contribution between zero and twenty points", () => {
    expect(scoreAdCandidate({ request, ad: { ...neutralAd, budgetPriority: 20 } })).toBe(20);
    expect(scoreAdCandidate({ request, ad: { ...neutralAd, budgetPriority: -4 } })).toBe(0);
  });

  it("caps CTR contribution at ten points", () => {
    expect(scoreAdCandidate({ request, ad: { ...neutralAd, ctr: 0.2 } })).toBe(10);
    expect(scoreAdCandidate({ request, ad: { ...neutralAd, ctr: 0.01 } })).toBe(2);
    expect(scoreAdCandidate({ request, ad: { ...neutralAd, ctr: -0.01 } })).toBe(0);
  });

  it("caps lead-rate contribution at ten points", () => {
    expect(scoreAdCandidate({ request, ad: { ...neutralAd, leadRate: 0.2 } })).toBe(10);
    expect(scoreAdCandidate({ request, ad: { ...neutralAd, leadRate: 0.01 } })).toBe(3);
    expect(scoreAdCandidate({ request, ad: { ...neutralAd, leadRate: -0.01 } })).toBe(0);
  });

  it("subtracts non-negative exposure penalty from the score", () => {
    expect(scoreAdCandidate({ request, ad: { ...neutralAd, exposurePenalty: 7 } })).toBe(-7);
    expect(scoreAdCandidate({ request, ad: { ...neutralAd, exposurePenalty: -7 } })).toBe(0);
  });
});
