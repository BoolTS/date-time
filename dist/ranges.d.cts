import type { TDateInput, TNowOptions, TTimeZoneOptions } from "./types.cjs";
/**
 * Lists the days between two dates, both included.
 * @param from First day.
 * @param to Last day.
 * @param options How to follow the calendar.
 * @param options.timeZone Time zone of the days, the one of the machine by default.
 * @returns The start of each day, or an empty list when `from` is on a later day than `to`.
 * @throws {RangeError} When a date or the time zone is not valid.
 */
export declare const eachDay: (from: TDateInput, to: TDateInput, options?: TTimeZoneOptions) => Array<Date>;
/**
 * Lists the last days, today included, from the oldest to today.
 * @param count Number of days, a whole number from 1.
 * @param options How to count.
 * @param options.now Date which counts as today, the current time by default.
 * @param options.timeZone Time zone of the days, the one of the machine by default.
 * @returns The start of each day.
 * @throws {RangeError} When the count, the date or the time zone is not valid.
 */
export declare const lastDays: (count: number, { now, timeZone }?: TNowOptions) => Array<Date>;
