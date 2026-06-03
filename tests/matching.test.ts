import { describe, expect, it } from "vitest";
import { scoreAdCandidate } from "../src/lib/matching";

describe("ad matching score", () => {
  it("scores exact city, service, context, and project matches higher", () => {
    const exact = scoreAdCandidate({
      request: {
        country: "Canada",
        city: "Vancouver",
        serviceType: "Construction Build",
        contentContext: "Construction Cost",
        projectType: "Single Family"
      },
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
      request: {
        country: "Canada",
        city: "Vancouver",
        serviceType: "Construction Build",
        contentContext: "Construction Cost",
        projectType: "Single Family"
      },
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
});
