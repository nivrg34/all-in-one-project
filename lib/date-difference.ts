import {
  calendarDifference,
  compareDates,
  daysBetween,
  parseDateOnly,
} from "./date-math.ts";

export function calculateDateDifference(firstDate: string, secondDate: string) {
  const first = parseDateOnly(firstDate);
  const second = parseDateOnly(secondDate);
  const [start, end] =
    compareDates(first, second) <= 0 ? [first, second] : [second, first];

  return {
    ...calendarDifference(start, end),
    totalDays: daysBetween(start, end),
  };
}
