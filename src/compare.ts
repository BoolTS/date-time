import type { TDateInput, TTimeUnit } from "./types.js";

import { toDate } from "./dates.js";
import { startOf } from "./math.js";
import { ETimeUnit } from "./units.js";

/**
 * Tells whether a date is before the current time.
 * @param time Date to check.
 * @param now Time to compare with, the current time by default.
 * @returns True when the date is in the past.
 * @throws {RangeError} When a date is not valid.
 */
export const isPast = (time: TDateInput, now: TDateInput = Date.now()): boolean => toDate(time) < toDate(now);

/**
 * Tells whether a date is after the current time.
 * @param time Date to check.
 * @param now Time to compare with, the current time by default.
 * @returns True when the date is in the future.
 * @throws {RangeError} When a date is not valid.
 */
export const isFuture = (time: TDateInput, now: TDateInput = Date.now()): boolean => toDate(time) > toDate(now);

/**
 * Tells whether an expiry date has been reached. The exact moment of expiry counts as expired.
 * @param expiredAt Expiry date to check.
 * @param now Time to compare with, the current time by default.
 * @returns True when the date has expired.
 * @throws {RangeError} When a date is not valid.
 */
export const isExpired = (expiredAt: TDateInput, now: TDateInput = Date.now()): boolean => !isFuture(expiredAt, now);

/**
 * Tells whether two dates are in the same year, month, day, hour, minute or second, in the time zone
 * of the machine.
 * @param first First date.
 * @param second Second date.
 * @param unit Unit to compare. Use `milliseconds` for the exact moment.
 * @returns True when both dates are in the same unit.
 * @throws {RangeError} When a date or the unit is not valid.
 */
export const isSame = (first: TDateInput, second: TDateInput, unit: TTimeUnit = ETimeUnit.day): boolean =>
    startOf(first, unit).getTime() === startOf(second, unit).getTime();

/**
 * Tells whether a date is between two others, both included.
 * @param time Date to check.
 * @param from Earliest date.
 * @param to Latest date.
 * @returns True when the date is in the range.
 * @throws {RangeError} When a date is not valid.
 */
export const isBetween = (time: TDateInput, from: TDateInput, to: TDateInput): boolean => {
    const date = toDate(time);
    const start = toDate(from);
    const end = toDate(to);

    return date >= start && date <= end;
};

/**
 * Finds the earliest date.
 * @param times Dates to compare, at least one.
 * @returns A new date.
 * @throws {RangeError} When there is no date or one is not valid.
 */
export const min = (...times: ReadonlyArray<TDateInput>): Date =>
    toDate(times.reduce<number>((lowest, time) => Math.min(lowest, toDate(time).getTime()), Infinity));

/**
 * Finds the latest date.
 * @param times Dates to compare, at least one.
 * @returns A new date.
 * @throws {RangeError} When there is no date or one is not valid.
 */
export const max = (...times: ReadonlyArray<TDateInput>): Date =>
    toDate(times.reduce<number>((highest, time) => Math.max(highest, toDate(time).getTime()), -Infinity));

/**
 * Keeps a date inside a range.
 * @param time Date to keep in the range.
 * @param from Earliest date.
 * @param to Latest date.
 * @returns A new date: the given one, or the nearest end of the range.
 * @throws {RangeError} When a date is not valid or `from` is after `to`.
 */
export const clamp = (time: TDateInput, from: TDateInput, to: TDateInput): Date => {
    if (toDate(from) > toDate(to)) {
        throw new RangeError("Invalid range: the start is after the end");
    }

    return min(max(time, from), to);
};
