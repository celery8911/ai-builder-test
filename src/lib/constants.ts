export const serviceTypes = [
  "Architectural Design",
  "Construction Build",
  "Mortgage Service",
  "Private Lending",
  "Engineering Service",
  "Material Supply",
  "Legal / Conveyancing",
  "Insurance",
  "Other"
] as const;

export const contentContexts = [
  "Construction Cost",
  "Loan",
  "Architectural Design",
  "Land Development Analysis",
  "Project Feasibility"
] as const;

export const projectTypes = ["Single Family", "Townhouse", "Condo", "Mixed Use", "Land Assembly"] as const;

export const countries = ["Canada", "United States"] as const;

export const cities = ["Vancouver", "Toronto", "Seattle", "Los Angeles", "New York"] as const;

export const durationOptions = [
  { label: "7 days", value: 7 },
  { label: "30 days", value: 30 },
  { label: "90 days", value: 90 }
] as const;
