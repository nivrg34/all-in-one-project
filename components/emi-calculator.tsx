"use client";

import { useState, type FormEvent } from "react";
import { calculateEmi, type EmiResult } from "@/lib/emi";
import {
  CalculatorInput,
  CalculatorPanel,
  formatAmount,
} from "@/components/calculator-fields";
import { Button } from "@/components/tool-controls";
import { ResultCard } from "@/components/result-card";

export function EmiCalculator() {
  const [amount, setAmount] = useState("");
  const [annualRate, setAnnualRate] = useState("");
  const [tenureYears, setTenureYears] = useState("");
  const [result, setResult] = useState<EmiResult | null>(null);
  const [error, setError] = useState("");

  function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const principal = Number(amount);
    const rate = Number(annualRate);
    const years = Number(tenureYears);
    if (
      !Number.isFinite(principal) ||
      !Number.isFinite(rate) ||
      !Number.isFinite(years) ||
      principal <= 0 ||
      rate < 0 ||
      years <= 0 ||
      !Number.isInteger(years)
    ) {
      setError(
        "Enter a loan amount above zero, a non-negative annual rate, and a whole number of years.",
      );
      setResult(null);
      return;
    }

    setError("");
    setResult(calculateEmi(principal, rate, years * 12));
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
      <CalculatorPanel>
        <form className="space-y-5" onSubmit={calculate}>
          <CalculatorInput
            id="emi-amount"
            label="Loan amount"
            min="0.01"
            onChange={setAmount}
            placeholder="e.g. 250000"
            step="any"
            value={amount}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <CalculatorInput
              id="emi-interest"
              label="Annual interest rate (%)"
              min="0"
              onChange={setAnnualRate}
              placeholder="e.g. 8.5"
              step="any"
              value={annualRate}
            />
            <CalculatorInput
              id="emi-tenure"
              label="Loan tenure (years)"
              min="1"
              onChange={setTenureYears}
              placeholder="e.g. 15"
              step="1"
              value={tenureYears}
            />
          </div>
          {error ? (
            <p aria-live="polite" className="text-sm text-red-700" role="alert">
              {error}
            </p>
          ) : null}
          <Button type="submit">Calculate EMI</Button>
        </form>
      </CalculatorPanel>

      <ResultCard
        description={
          result
            ? "Estimated repayment, using the same currency as your loan amount."
            : "Enter loan details to estimate the monthly payment and total interest."
        }
        title="Repayment estimate"
      >
        {result ? (
          <dl className="divide-y divide-slate-100">
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-sm text-slate-600">Monthly payment</dt>
              <dd className="text-lg font-semibold text-indigo-700">
                {formatAmount(result.monthlyPayment)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-sm text-slate-600">Total repayment</dt>
              <dd className="font-medium text-slate-900">
                {formatAmount(result.totalPayment)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-sm text-slate-600">Total interest</dt>
              <dd className="font-medium text-slate-900">
                {formatAmount(result.totalInterest)}
              </dd>
            </div>
          </dl>
        ) : null}
      </ResultCard>
    </div>
  );
}
