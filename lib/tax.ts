// Pakistan salaried income tax — Finance Act 2025 (Tax Year 2025-26, 1 Jul 2025 – 30 Jun 2026)
// Sources: FBR Budget 2025-26 Salient Features; FBR Circular No. 01 of 2025-26.
// FY 2024-25 figures included for comparison (Finance Act 2024).

export interface Slab {
  from: number; // annual taxable income, inclusive lower bound
  to: number | null; // null = no upper limit
  rate: number; // marginal rate, e.g. 0.11 = 11%
  baseTax: number; // fixed tax payable at the start of this slab
}

export interface SlabBreakdown {
  slab: Slab;
  taxableInSlab: number;
  taxInSlab: number;
}

export interface TaxResult {
  annualIncome: number;
  annualTax: number;
  surcharge: number;
  totalAnnualTax: number;
  monthlyTax: number;
  monthlyTakeHome: number;
  annualTakeHome: number;
  effectiveRate: number; // total tax / income
  marginalRate: number;
  breakdown: SlabBreakdown[];
}

export const SLABS_2025_26: Slab[] = [
  { from: 0, to: 600_000, rate: 0, baseTax: 0 },
  { from: 600_000, to: 1_200_000, rate: 0.01, baseTax: 0 },
  { from: 1_200_000, to: 2_200_000, rate: 0.11, baseTax: 6_000 },
  { from: 2_200_000, to: 3_200_000, rate: 0.23, baseTax: 116_000 },
  { from: 3_200_000, to: 4_100_000, rate: 0.3, baseTax: 346_000 },
  { from: 4_100_000, to: null, rate: 0.35, baseTax: 616_000 },
];

export const SLABS_2024_25: Slab[] = [
  { from: 0, to: 600_000, rate: 0, baseTax: 0 },
  { from: 600_000, to: 1_200_000, rate: 0.05, baseTax: 0 },
  { from: 1_200_000, to: 2_200_000, rate: 0.15, baseTax: 30_000 },
  { from: 2_200_000, to: 3_200_000, rate: 0.25, baseTax: 180_000 },
  { from: 3_200_000, to: 4_100_000, rate: 0.3, baseTax: 430_000 },
  { from: 4_100_000, to: null, rate: 0.35, baseTax: 700_000 },
];

export const SURCHARGE_THRESHOLD = 10_000_000;

export function calculateTax(annualIncome: number, slabs: Slab[], surchargeRate: number): TaxResult {
  const income = Math.max(0, Math.floor(annualIncome));
  let annualTax = 0;
  let marginalRate = 0;
  const breakdown: SlabBreakdown[] = [];

  for (const slab of slabs) {
    const upper = slab.to ?? Infinity;
    if (income <= slab.from) {
      breakdown.push({ slab, taxableInSlab: 0, taxInSlab: 0 });
      continue;
    }
    const taxableInSlab = Math.min(income, upper) - slab.from;
    const taxInSlab = taxableInSlab * slab.rate;
    annualTax += taxInSlab;
    if (income > slab.from) marginalRate = slab.rate;
    breakdown.push({ slab, taxableInSlab, taxInSlab });
  }

  const surcharge = income > SURCHARGE_THRESHOLD ? annualTax * surchargeRate : 0;
  const totalAnnualTax = annualTax + surcharge;

  return {
    annualIncome: income,
    annualTax,
    surcharge,
    totalAnnualTax,
    monthlyTax: totalAnnualTax / 12,
    monthlyTakeHome: income / 12 - totalAnnualTax / 12,
    annualTakeHome: income - totalAnnualTax,
    effectiveRate: income > 0 ? totalAnnualTax / income : 0,
    marginalRate,
    breakdown,
  };
}

export function formatPKR(value: number): string {
  return "Rs " + Math.round(value).toLocaleString("en-PK");
}

export function formatPct(value: number): string {
  return (value * 100).toFixed(value < 0.01 && value > 0 ? 2 : 1) + "%";
}

export function slabLabel(slab: Slab): string {
  const fmt = (n: number) => (n >= 1_000_000 ? `Rs ${(n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 1)}M` : `Rs ${(n / 1_000).toLocaleString("en-PK")}K`);
  const fmtExact = (n: number) => `Rs ${n.toLocaleString("en-PK")}`;
  if (slab.to === null) return `Above ${fmt(slab.from)}`;
  if (slab.from === 0) return `Up to ${fmt(slab.to)}`;
  return `${fmtExact(slab.from + 1)} – ${fmt(slab.to)}`;
}
