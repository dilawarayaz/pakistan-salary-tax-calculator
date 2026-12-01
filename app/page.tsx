"use client";

import { useEffect, useMemo, useState } from "react";
import {
  SLABS_2024_25,
  SLABS_2025_26,
  SURCHARGE_THRESHOLD,
  calculateTax,
  formatPKR,
  formatPct,
  slabLabel,
} from "../lib/tax";

const PRESETS = [50_000, 100_000, 150_000, 200_000, 300_000, 500_000];
const STORAGE_KEY = "pk-salary-tax-calculator:last-salary";

export default function Home() {
  const [monthlySalary, setMonthlySalary] = useState<number>(150_000);
  const [input, setInput] = useState<string>("150000");
  const [mode, setMode] = useState<"monthly" | "annual">("monthly");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const value = Number(saved);
        if (Number.isFinite(value) && value > 0 && value <= 100_000_000) {
          setMonthlySalary(value);
          setInput(String(value));
        }
      }
    } catch {
      // localStorage unavailable — ignore
    }
  }, []);

  const result = useMemo(
    () => calculateTax(monthlySalary * 12, SLABS_2025_26, 0.09),
    [monthlySalary]
  );
  const lastYear = useMemo(
    () => calculateTax(monthlySalary * 12, SLABS_2024_25, 0.1),
    [monthlySalary]
  );
  const savings = lastYear.totalAnnualTax - result.totalAnnualTax;
  const maxSlabTax = Math.max(...result.breakdown.map((b) => b.taxInSlab), 1);

  function handleInput(value: string) {
    setInput(value);
    const cleaned = value.replace(/[^0-9]/g, "");
    if (cleaned === "") {
      setError("Please enter your salary.");
      return;
    }
    const num = Number(cleaned);
    if (!Number.isFinite(num) || num <= 0) {
      setError("Please enter a salary greater than zero.");
      return;
    }
    if (num > 100_000_000) {
      setError("Please enter a monthly salary up to Rs 100,000,000.");
      return;
    }
    setError(null);
    const monthly = mode === "monthly" ? num : Math.round(num / 12);
    setMonthlySalary(monthly);
    try {
      localStorage.setItem(STORAGE_KEY, String(monthly));
    } catch {
      // ignore
    }
  }

  function handleMode(next: "monthly" | "annual") {
    setMode(next);
    setInput(next === "monthly" ? String(monthlySalary) : String(monthlySalary * 12));
    setError(null);
  }

  async function copyResult() {
    const text =
      `Pakistan Salary Tax 2025-26\n` +
      `Monthly salary: ${formatPKR(monthlySalary)}\n` +
      `Monthly tax: ${formatPKR(result.monthlyTax)}\n` +
      `Monthly take-home: ${formatPKR(result.monthlyTakeHome)}\n` +
      `Annual tax: ${formatPKR(result.totalAnnualTax)} (effective rate ${formatPct(result.effectiveRate)})`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Could not copy — your browser blocked clipboard access.");
    }
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
      <header className="text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-600">
          Tax Year 2025-26 · Finance Act 2025
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Pakistan Salary Tax Calculator
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-slate-600">
          Enter your salary and instantly see how much income tax FBR will deduct,
          your take-home pay, and exactly how each tax slab applies to you.
        </p>
      </header>

      {/* Input card */}
      <section className="mt-8 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label htmlFor="salary" className="text-sm font-semibold text-slate-700">
            Your gross salary
          </label>
          <div className="flex rounded-lg bg-slate-100 p-1" role="tablist" aria-label="Salary period">
            {(["monthly", "annual"] as const).map((m) => (
              <button
                key={m}
                role="tab"
                aria-selected={mode === m}
                onClick={() => handleMode(m)}
                className={`rounded-md px-3 py-1.5 text-sm font-medium capitalize transition ${
                  mode === m ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <div className="relative mt-3">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg font-semibold text-slate-400">
            Rs
          </span>
          <input
            id="salary"
            type="text"
            inputMode="numeric"
            value={input}
            onChange={(e) => handleInput(e.target.value)}
            className="w-full rounded-xl border border-slate-300 py-3 pl-12 pr-4 text-2xl font-bold tracking-tight outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            placeholder="150,000"
            aria-describedby="salary-error"
          />
        </div>
        {error && (
          <p id="salary-error" role="alert" className="mt-2 text-sm font-medium text-red-600">
            {error}
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          <span className="mr-1 self-center text-xs font-medium uppercase tracking-wide text-slate-400">
            Try:
          </span>
          {PRESETS.map((p) => (
            <button
              key={p}
              onClick={() => {
                setMonthlySalary(p);
                setInput(mode === "monthly" ? String(p) : String(p * 12));
                setError(null);
                try {
                  localStorage.setItem(STORAGE_KEY, String(p));
                } catch {
                  // ignore
                }
              }}
              className={`rounded-full border px-3 py-1 text-sm font-medium transition ${
                monthlySalary === p
                  ? "border-brand-600 bg-brand-50 text-brand-700"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
              }`}
            >
              Rs {p.toLocaleString("en-PK")}
            </button>
          ))}
        </div>
      </section>

      {/* Results */}
      <section className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4" aria-live="polite">
        <ResultCard label="Monthly tax" value={formatPKR(result.monthlyTax)} highlight />
        <ResultCard label="Monthly take-home" value={formatPKR(result.monthlyTakeHome)} />
        <ResultCard label="Annual tax" value={formatPKR(result.totalAnnualTax)} />
        <ResultCard label="Effective tax rate" value={formatPct(result.effectiveRate)} />
      </section>

      <section className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-brand-50 p-4 ring-1 ring-brand-100 sm:p-5">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-brand-700">
            Your marginal tax rate is {formatPct(result.marginalRate)}
          </p>
          <p className="mt-0.5 text-sm text-slate-600">
            {result.totalAnnualTax === 0
              ? "Your salary is fully exempt — no income tax is due."
              : `Only the part of your salary above ${formatPKR(
                  result.breakdown.find((b) => b.taxInSlab > 0)?.slab.from ?? 0
                )} is taxed at this rate. The rest is taxed at lower rates — that is why your effective rate is lower.`}
          </p>
          {savings > 0 && (
            <p className="mt-1.5 text-sm font-medium text-brand-700">
              vs last year you save {formatPKR(savings)} a year ({formatPKR(savings / 12)}/month) thanks to the Finance Act 2025 cuts.
            </p>
          )}
        </div>
        <button
          onClick={copyResult}
          className="shrink-0 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
        >
          {copied ? "Copied ✓" : "Copy result"}
        </button>
      </section>

      {/* Slab breakdown */}
      <section className="mt-8 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
        <h2 className="text-lg font-bold text-slate-900">How your tax is calculated</h2>
        <p className="mt-1 text-sm text-slate-500">
          Pakistan uses progressive slabs — each part of your salary is taxed only at its own slab rate.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-400">
                <th className="py-2 pr-2 font-semibold">Annual income slab</th>
                <th className="py-2 pr-2 font-semibold">Rate</th>
                <th className="py-2 pr-2 font-semibold">Taxed in this slab</th>
                <th className="py-2 text-right font-semibold">Tax</th>
              </tr>
            </thead>
            <tbody>
              {result.breakdown.map((b, i) => (
                <tr key={i} className="border-b border-slate-100 last:border-0">
                  <td className="py-3 pr-2 font-medium text-slate-700">{slabLabel(b.slab)}</td>
                  <td className="py-3 pr-2 text-slate-600">{formatPct(b.slab.rate)}</td>
                  <td className="py-3 pr-2">
                    <div className="flex items-center gap-2">
                      <span className="w-28 shrink-0 text-slate-600">{formatPKR(b.taxableInSlab)}</span>
                      <span className="hidden h-2 flex-1 overflow-hidden rounded-full bg-slate-100 sm:block">
                        <span
                          className="block h-full rounded-full bg-brand-500"
                          style={{ width: `${(b.taxInSlab / maxSlabTax) * 100}%` }}
                        />
                      </span>
                    </div>
                  </td>
                  <td className="py-3 text-right font-semibold text-slate-900">{formatPKR(b.taxInSlab)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="font-bold text-slate-900">
                <td className="pt-3 pr-2" colSpan={3}>
                  Total tax before surcharge
                </td>
                <td className="pt-3 text-right">{formatPKR(result.annualTax)}</td>
              </tr>
              {result.surcharge > 0 && (
                <tr className="font-bold text-slate-900">
                  <td className="pt-2 pr-2" colSpan={3}>
                    Section 4AB surcharge (9% — income over {formatPKR(SURCHARGE_THRESHOLD)})
                  </td>
                  <td className="pt-2 text-right">{formatPKR(result.surcharge)}</td>
                </tr>
              )}
              <tr className="font-bold text-brand-700">
                <td className="pt-2 pr-2" colSpan={3}>
                  Total annual tax
                </td>
                <td className="pt-2 text-right">{formatPKR(result.totalAnnualTax)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* Comparison */}
      <section className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-400">Tax Year 2025-26 (now)</h3>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{formatPKR(result.totalAnnualTax)} / year</p>
          <p className="mt-1 text-sm text-slate-500">{formatPKR(result.monthlyTax)} per month · {formatPct(result.effectiveRate)} effective</p>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-400">Tax Year 2024-25 (last year)</h3>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{formatPKR(lastYear.totalAnnualTax)} / year</p>
          <p className="mt-1 text-sm text-slate-500">
            {formatPKR(lastYear.monthlyTax)} per month · {formatPct(lastYear.effectiveRate)} effective
            {savings !== 0 && (
              <span className="ml-1 font-semibold text-brand-600">
                ({savings > 0 ? "you save " : "you pay "}{formatPKR(Math.abs(savings))} vs last year)
              </span>
            )}
          </p>
        </div>
      </section>

      {/* Slabs reference */}
      <section className="mt-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
        <h2 className="text-lg font-bold text-slate-900">FBR salaried tax slabs — Tax Year 2025-26</h2>
        <ul className="mt-3 space-y-2 text-sm text-slate-600">
          {SLABS_2025_26.map((s, i) => (
            <li key={i} className="flex justify-between gap-4 border-b border-slate-100 pb-2 last:border-0 last:pb-0">
              <span>{slabLabel(s)}</span>
              <span className="font-semibold text-slate-900">
                {s.rate === 0 ? "0%" : `${formatPct(s.rate)}${s.baseTax > 0 ? ` + ${formatPKR(s.baseTax)} fixed` : ""}`}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-slate-500">
          Plus a 9% surcharge under Section 4AB when annual taxable income exceeds {formatPKR(SURCHARGE_THRESHOLD)}.
        </p>
      </section>

      <footer className="mt-8 text-center text-xs leading-relaxed text-slate-400">
        <p>
          Estimates only, for salaried individuals under the Finance Act 2025 (FBR, Tax Year 2025-26).
          Actual deductions depend on your employer&apos;s payroll, allowances, rebates and tax credits.
          This tool is not tax advice — consult a tax professional for your return.
        </p>
        <p className="mt-2">
          Built with Next.js, React, TypeScript &amp; Tailwind CSS ·{" "}
          <a className="font-medium text-brand-600 underline" href="https://github.com/dilawarayaz/pakistan-salary-tax-calculator" target="_blank" rel="noreferrer">
            View source on GitHub
          </a>
        </p>
      </footer>
    </main>
  );
}

function ResultCard({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div
      className={`rounded-2xl p-4 shadow-sm ring-1 sm:p-5 ${
        highlight ? "bg-slate-900 text-white ring-slate-900" : "bg-white text-slate-900 ring-slate-200"
      }`}
    >
      <p className={`text-xs font-semibold uppercase tracking-wide ${highlight ? "text-slate-400" : "text-slate-400"}`}>
        {label}
      </p>
      <p className="mt-1.5 break-words text-xl font-extrabold tracking-tight sm:text-2xl">{value}</p>
    </div>
  );
}
