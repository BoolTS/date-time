import type { TDateInput, TLastDaysOptions } from "./types.js";
/**
 * Lists the days between two dates, both included, in the time zone of the machine.
 * @param from First day.
 * @param to Last day.
 * @returns The start of each day, or an empty list when `from` is on a later day than `to`.
 * @throws {RangeError} When a date is not valid.
 */
export declare const eachDay: (from: TDateInput, to: TDateInput) => Array<Date>;
/**
 * Lists the last days, today included, from the oldest to today.
 * @param count Number of days, a whole number from 1.
 * @param options How to count.
 * @param options.now Date which counts as today, the current time by default.
 * @returns The start of each day.
 * @throws {RangeError} When the count or the date is not valid.
 */
export declare const lastDays: (count: number, { now }?: TLastDaysOptions) => Array<Date>;
