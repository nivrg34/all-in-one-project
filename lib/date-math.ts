export type DateParts = {
  year: number;
  month: number;
  day: number;
};

export type CalendarDifference = {
  years: number;
  months: number;
  days: number;
};

export function parseDateOnly(value: string): DateParts {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    throw new RangeError("Date must use the YYYY-MM-DD format.");
  }

  const [, yearText, monthText, dayText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  if (
    year < 1 ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > daysInMonth(year, month)
  ) {
    throw new RangeError("Date is not a valid calendar date.");
  }

  return { year, month, day };
}

export function compareDates(left: DateParts, right: DateParts): number {
  return (
    left.year - right.year ||
    left.month - right.month ||
    left.day - right.day
  );
}

export function daysBetween(start: DateParts, end: DateParts): number {
  return utcDayNumber(end) - utcDayNumber(start);
}

export function calendarDifference(
  start: DateParts,
  end: DateParts,
): CalendarDifference {
  if (compareDates(start, end) > 0) {
    throw new RangeError("The end date must be on or after the start date.");
  }

  let years = end.year - start.year;
  let yearAnchor = addMonthsClamped(start, years * 12);
  if (compareDates(yearAnchor, end) > 0) {
    years -= 1;
    yearAnchor = addMonthsClamped(start, years * 12);
  }

  let months =
    (end.year - yearAnchor.year) * 12 + end.month - yearAnchor.month;
  let monthAnchor = addMonthsClamped(yearAnchor, months);
  if (compareDates(monthAnchor, end) > 0) {
    months -= 1;
    monthAnchor = addMonthsClamped(yearAnchor, months);
  }

  return {
    years,
    months,
    days: daysBetween(monthAnchor, end),
  };
}

function addMonthsClamped(date: DateParts, monthsToAdd: number): DateParts {
  const monthIndex = date.year * 12 + date.month - 1 + monthsToAdd;
  const year = Math.floor(monthIndex / 12);
  const month = (monthIndex % 12) + 1;
  return {
    year,
    month,
    day: Math.min(date.day, daysInMonth(year, month)),
  };
}

function daysInMonth(year: number, month: number): number {
  if (month === 2) {
    return isLeapYear(year) ? 29 : 28;
  }
  return [4, 6, 9, 11].includes(month) ? 30 : 31;
}

function isLeapYear(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

function utcDayNumber({ year, month, day }: DateParts): number {
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  date.setUTCHours(0, 0, 0, 0);
  return date.getTime() / 86_400_000;
}
