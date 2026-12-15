import { parseDateOnly } from "./date-math.ts";
import {
  BS_END_YEAR,
  BS_MONTH_LENGTHS,
  BS_START_YEAR,
} from "./bs-month-lengths.ts";

const DAY_MS = 86_400_000;
const AD_EPOCH_UTC = Date.UTC(1943, 3, 14);

export type BSDate = {
  year: number;
  month: number;
  day: number;
};

const totalSupportedDays = BS_MONTH_LENGTHS.reduce(
  (total, months) => total + months.reduce((yearTotal, days) => yearTotal + days, 0),
  0,
);

export const BS_AD_RANGE = {
  bsStart: `${BS_START_YEAR}-01-01`,
  bsEnd: `${BS_END_YEAR}-12-${String(
    BS_MONTH_LENGTHS[BS_MONTH_LENGTHS.length - 1][11],
  ).padStart(2, "0")}`,
  adStart: formatAdDate(new Date(AD_EPOCH_UTC)),
  adEnd: formatAdDate(
    new Date(AD_EPOCH_UTC + (totalSupportedDays - 1) * DAY_MS),
  ),
} as const;

export function daysInBsMonth(year: number, month: number): number {
  validateBsYear(year);
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new RangeError("BS month must be between 1 and 12.");
  }
  return BS_MONTH_LENGTHS[year - BS_START_YEAR][month - 1];
}

export function bsToAd({ year, month, day }: BSDate): string {
  const monthLength = daysInBsMonth(year, month);
  if (!Number.isInteger(day) || day < 1 || day > monthLength) {
    throw new RangeError("BS day is outside the selected month's range.");
  }

  let daysFromEpoch = day - 1;
  for (let yearIndex = 0; yearIndex < year - BS_START_YEAR; yearIndex += 1) {
    daysFromEpoch += BS_MONTH_LENGTHS[yearIndex].reduce(
      (total, days) => total + days,
      0,
    );
  }
  for (let monthIndex = 0; monthIndex < month - 1; monthIndex += 1) {
    daysFromEpoch += BS_MONTH_LENGTHS[year - BS_START_YEAR][monthIndex];
  }

  return formatAdDate(new Date(AD_EPOCH_UTC + daysFromEpoch * DAY_MS));
}

export function adToBs(adDate: string): BSDate {
  const { year, month, day } = parseDateOnly(adDate);
  const daysFromEpoch =
    (Date.UTC(year, month - 1, day) - AD_EPOCH_UTC) / DAY_MS;
  if (
    !Number.isInteger(daysFromEpoch) ||
    daysFromEpoch < 0 ||
    daysFromEpoch >= totalSupportedDays
  ) {
    throw new RangeError(
      `AD date must be between ${BS_AD_RANGE.adStart} and ${BS_AD_RANGE.adEnd}.`,
    );
  }

  let remainingDays = daysFromEpoch;
  for (let yearIndex = 0; yearIndex < BS_MONTH_LENGTHS.length; yearIndex += 1) {
    const months = BS_MONTH_LENGTHS[yearIndex];
    const daysInYear = months.reduce((total, days) => total + days, 0);
    if (remainingDays >= daysInYear) {
      remainingDays -= daysInYear;
      continue;
    }

    for (let monthIndex = 0; monthIndex < months.length; monthIndex += 1) {
      if (remainingDays < months[monthIndex]) {
        return {
          year: BS_START_YEAR + yearIndex,
          month: monthIndex + 1,
          day: remainingDays + 1,
        };
      }
      remainingDays -= months[monthIndex];
    }
  }

  throw new RangeError("AD date is outside the supported BS calendar range.");
}

function validateBsYear(year: number) {
  if (
    !Number.isInteger(year) ||
    year < BS_START_YEAR ||
    year > BS_END_YEAR
  ) {
    throw new RangeError(
      `BS year must be between ${BS_START_YEAR} and ${BS_END_YEAR}.`,
    );
  }
}

function formatAdDate(date: Date): string {
  return [
    String(date.getUTCFullYear()).padStart(4, "0"),
    String(date.getUTCMonth() + 1).padStart(2, "0"),
    String(date.getUTCDate()).padStart(2, "0"),
  ].join("-");
}
