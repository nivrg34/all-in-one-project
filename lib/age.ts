import {
  calendarDifference,
  compareDates,
  parseDateOnly,
} from "./date-math.ts";

export function calculateAge(birthDate: string, asOfDate: string) {
  const birth = parseDateOnly(birthDate);
  const asOf = parseDateOnly(asOfDate);
  if (compareDates(birth, asOf) > 0) {
    throw new RangeError("Birth date must not be after the calculation date.");
  }
  return calendarDifference(birth, asOf);
}
