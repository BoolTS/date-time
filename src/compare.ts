import type { TDateInput, TNowOptions, TTimeUnit, TTimeZoneOptions } from "./types.js";

import { toDate } from "./dates.js";
import { startOf } from "./math.js";
import { ETimeUnit } from "./units.js";

/**
 * Tells whether a date is before another.
 * @param first First date.
 * @param second Second date.
 * @param unit Unit to compare, such as `day` to leave out the time of day. The default is the exact moment.
 * @param options How to follow the calendar.
 * @param options.timeZone Time zone of the calendar, the one of the machine by default.
 * @returns True when the first date is in an earlier unit.
 * @throws {RangeError} When a date, the unit or the time zone is not valid.
 */
export const isBefore = (
    first: TDateInput,
    second: TDateInput,
    unit: TTimeUnit = ETimeUnit.milliseconds,
    options: TTimeZoneOptions = {}
): boolean => startOf(first, unit, options) < startOf(second, unit, options);

/**
 * Tells whether a date is after another.
 * @param first First date.
 * @param second Second date.
 * @param unit Unit to compare, such as `day` to leave out the time of day. The default is the exact moment.
 * @param options How to follow the calendar.
 * @param options.timeZone Time zone of the calendar, the one of the machine by default.
 * @returns True when the first date is in a later unit.
 * @throws {RangeError} When a date, the unit or the time zone is not valid.
 */
export const isAfter = (
    first: TDateInput,
    second: TDateInput,
    unit: TTimeUnit = ETimeUnit.milliseconds,
    options: TTimeZoneOptions = {}
): boolean => startOf(first, unit, options) > startOf(second, unit, options);

/**
 * Tells whether a date is before the current time.
 * @param time Date to check.
 * @param unit Unit to compare, such as `day` to leave out the time of day. The default is the exact moment.
 * @param options What to compare with.
 * @param options.now Time to compare with, the current time by default.
 * @param options.timeZone Time zone of the calendar, the one of the machine by default.
 * @returns True when the date is in the past.
 * @throws {RangeError} When a date, the unit or the time zone is not valid.
 */
export const isPast = (
    time: TDateInput,
    unit: TTimeUnit = ETimeUnit.milliseconds,
    { now = Date.now(), timeZone }: TNowOptions = {}
): boolean => isBefore(time, now, unit, { timeZone });

/**
 * Tells whether a date is after the current time.
 * @param time Date to check.
 * @param unit Unit to compare, such as `day` to leave out the time of day. The default is the exact moment.
 * @param options What to compare with.
 * @param options.now Time to compare with, the current time by default.
 * @param options.timeZone Time zone of the calendar, the one of the machine by default.
 * @returns True when the date is in the future.
 * @throws {RangeError} When a date, the unit or the time zone is not valid.
 */
export const isFuture = (
    time: TDateInput,
    unit: TTimeUnit = ETimeUnit.milliseconds,
    { now = Date.now(), timeZone }: TNowOptions = {}
): boolean => isAfter(time, now, unit, { timeZone });

/**
 * Tells whether an expiry date has been reached. The moment of expiry counts as expired, and with a
 * larger unit the whole unit does: by `day`, a date is expired from the start of its day.
 * @param expiredAt Expiry date to check.
 * @param unit Unit to compare, such as `day` to leave out the time of day. The default is the exact moment.
 * @param options What to compare with.
 * @param options.now Time to compare with, the current time by default.
 * @param options.timeZone Time zone of the calendar, the one of the machine by default.
 * @returns True when the date has expired.
 * @throws {RangeError} When a date, the unit or the time zone is not valid.
 */
export const isExpired = (
    expiredAt: TDateInput,
    unit: TTimeUnit = ETimeUnit.milliseconds,
    { now = Date.now(), timeZone }: TNowOptions = {}
): boolean => !isAfter(expiredAt, now, unit, { timeZone });

/**
 * Tells whether two dates are in the same year, month, day, hour, minute or second.
 * @param first First date.
 * @param second Second date.
 * @param unit Unit to compare. Use `milliseconds` for the exact moment.
 * @param options How to follow the calendar.
 * @param options.timeZone Time zone of the calendar, the one of the machine by default.
 * @returns True when both dates are in the same unit.
 * @throws {RangeError} When a date, the unit or the time zone is not valid.
 */
export const isSame = (
    first: TDateInput,
    second: TDateInput,
    unit: TTimeUnit = ETimeUnit.day,
    options: TTimeZoneOptions = {}
): boolean => startOf(first, unit, options).getTime() === startOf(second, unit, options).getTime();

/**
 * Tells whether a date is between two others, both included.
 * @param time Date to check.
 * @param from Earliest date.
 * @param to Latest date.
 * @param unit Unit to compare, such as `day` to leave out the time of day. The default is the exact moment.
 * @param options How to follow the calendar.
 * @param options.timeZone Time zone of the calendar, the one of the machine by default.
 * @returns True when the date is in the range.
 * @throws {RangeError} When a date, the unit or the time zone is not valid.
 */
export const isBetween = (
    time: TDateInput,
    from: TDateInput,
    to: TDateInput,
    unit: TTimeUnit = ETimeUnit.milliseconds,
    options: TTimeZoneOptions = {}
): boolean => !isBefore(time, from, unit, options) && !isAfter(time, to, unit, options);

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
