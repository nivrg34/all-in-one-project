export type EmiResult = {
  monthlyPayment: number;
  totalPayment: number;
  totalInterest: number;
};

export function calculateEmi(
  principal: number,
  annualInterestRatePercent: number,
  tenureMonths: number,
): EmiResult {
  if (
    !Number.isFinite(principal) ||
    !Number.isFinite(annualInterestRatePercent) ||
    !Number.isFinite(tenureMonths)
  ) {
    throw new RangeError("EMI inputs must be finite numbers.");
  }
  if (principal <= 0) {
    throw new RangeError("Loan amount must be greater than zero.");
  }
  if (annualInterestRatePercent < 0) {
    throw new RangeError("Interest rate must not be negative.");
  }
  if (!Number.isInteger(tenureMonths) || tenureMonths <= 0) {
    throw new RangeError("Tenure must be a positive whole number of months.");
  }

  const monthlyRate = annualInterestRatePercent / 100 / 12;
  const monthlyPayment =
    monthlyRate === 0
      ? principal / tenureMonths
      : (principal *
          monthlyRate *
          (1 + monthlyRate) ** tenureMonths) /
        ((1 + monthlyRate) ** tenureMonths - 1);
  const totalPayment = monthlyPayment * tenureMonths;

  return {
    monthlyPayment,
    totalPayment,
    totalInterest: totalPayment - principal,
  };
}
