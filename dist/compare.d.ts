import type { TDateInput } from "./types.js";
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
