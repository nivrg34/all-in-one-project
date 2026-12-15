function assertFinite(value: number, name: string) {
  if (!Number.isFinite(value)) {
    throw new RangeError(`${name} must be a finite number.`);
  }
}

export function percentageOf(percent: number, value: number): number {
  assertFinite(percent, "Percent");
  assertFinite(value, "Value");
  return (percent / 100) * value;
}

export function percentageFrom(part: number, whole: number): number {
  assertFinite(part, "Part");
  assertFinite(whole, "Whole");
  if (whole === 0) {
    throw new RangeError("Whole must not be zero.");
  }
  return (part / whole) * 100;
}

export function percentageChange(previous: number, current: number): number {
  assertFinite(previous, "Previous value");
  assertFinite(current, "Current value");
  if (previous === 0) {
    throw new RangeError("Percentage change is undefined from a zero baseline.");
  }
  return ((current - previous) / previous) * 100;
}
