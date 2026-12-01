# Pakistan Salary Tax Calculator 2025-26

A free, fast salary tax calculator for salaried individuals in Pakistan. Enter your monthly or annual salary and instantly see your FBR income tax, monthly deduction, take-home pay, and a full slab-by-slab breakdown — based on the **Finance Act 2025 (Tax Year 2025-26)**.

**Live demo:** https://pakistan-salary-tax-calculator.vercel.app/

## Features

- **Monthly / annual salary input** with quick preset salaries
- **Instant results**: monthly tax, monthly take-home, annual tax, effective tax rate, marginal tax rate
- **Slab-by-slab breakdown** showing exactly how much of your salary is taxed at each rate
- **Year-on-year comparison** with Tax Year 2024-25, so you can see how much the Finance Act 2025 saves you
- **Section 4AB surcharge** (9%) automatically applied when annual income exceeds Rs 10,000,000
- **Copy result** button to share your calculation
- **Remembers your last salary** in your browser (localStorage)
- Fully responsive, works offline after load — no API keys, no backend, no tracking

## Tax slabs used (FBR, Tax Year 2025-26)

| Annual taxable income | Tax |
| --- | --- |
| Up to Rs 600,000 | 0% |
| Rs 600,001 – 1,200,000 | 1% of amount exceeding 600,000 |
| Rs 1,200,001 – 2,200,000 | Rs 6,000 + 11% of amount exceeding 1,200,000 |
| Rs 2,200,001 – 3,200,000 | Rs 116,000 + 23% of amount exceeding 2,200,000 |
| Rs 3,200,001 – 4,100,000 | Rs 346,000 + 30% of amount exceeding 3,200,000 |
| Above Rs 4,100,000 | Rs 616,000 + 35% of amount exceeding 4,100,000 |

Plus a 9% surcharge under Section 4AB when annual taxable income exceeds Rs 10,000,000.

Sources: FBR Budget 2025-26 Salient Features; FBR Circular No. 01 of 2025-26.

## Tech stack

- **Next.js 14** (App Router)
- **React 18 + TypeScript**
- **Tailwind CSS**

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build

```bash
npm run build
npm start
```

## Disclaimer

Estimates only, for salaried individuals under the Finance Act 2025. Actual deductions depend on your employer's payroll, allowances, rebates and tax credits. This tool is not tax advice.
