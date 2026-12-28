import type { TDateInput, TTimeUnit } from "./types.js";
/**
 * Tells whether a date is before the current time.
 * @param time Date to check.
 * @param now Time to compare with, the current time by default.
 * @returns True when the date is in the past.
 * @throws {RangeError} When a date is not valid.
 */
export declare const isPast: (time: TDateInput, now?: TDateInput) => boolean;
/**
 * Tells whether a date is after the current time.
 * @param time Date to check.
 * @param now Time to compare with, the current time by default.
 * @returns True when the date is in the future.
 * @throws {RangeError} When a date is not valid.
 */
export declare const isFuture: (time: TDateInput, now?: TDateInput) => boolean;
/**
 * Tells whether an expiry date has been reached. The exact moment of expiry counts as expired.
 * @param expiredAt Expiry date to check.
 * @param now Time to compare with, the current time by default.
 * @returns True when the date has expired.
 * @throws {RangeError} When a date is not valid.
 */
export declare const isExpired: (expiredAt: TDateInput, now?: TDateInput) => boolean;
/**
 * Tells whether two dates are in the same year, month, day, hour, minute or second, in the time zone
 * of the machine.
 * @param first First date.
 * @param second Second date.
 * @param unit Unit to compare. Use `milliseconds` for the exact moment.
 * @returns True when both dates are in the same unit.
 * @throws {RangeError} When a date or the unit is not valid.
 */
export declare const isSame: (first: TDateInput, second: TDateInput, unit?: TTimeUnit) => boolean;
/**
 * Tells whether a date is between two others, both included.
 * @param time Date to check.
 * @param from Earliest date.
 * @param to Latest date.
 * @returns True when the date is in the range.
 * @throws {RangeError} When a date is not valid.
 */
export declare const isBetween: (time: TDateInput, from: TDateInput, to: TDateInput) => boolean;
/**
 * Finds the earliest date.
 * @param times Dates to compare, at least one.
 * @returns A new date.
 * @throws {RangeError} When there is no date or one is not valid.
 */
export declare const min: (...times: ReadonlyArray<TDateInput>) => Date;
/**
 * Finds the latest date.
 * @param times Dates to compare, at least one.
 * @returns A new date.
 * @throws {RangeError} When there is no date or one is not valid.
 */
export declare const max: (...times: ReadonlyArray<TDateInput>) => Date;
/**
 * Keeps a date inside a range.
 * @param time Date to keep in the range.
 * @param from Earliest date.
 * @param to Latest date.
 * @returns A new date: the given one, or the nearest end of the range.
 * @throws {RangeError} When a date is not valid or `from` is after `to`.
 */
export declare const clamp: (time: TDateInput, from: TDateInput, to: TDateInput) => Date;
