import { toDate } from "./dates.js";
/**
 * Tells whether a date is before the current time.
 * @param time Date to check.
 * @param now Time to compare with, the current time by default.
 * @returns True when the date is in the past.
 * @throws {RangeError} When a date is not valid.
 */
export const isPast = (time, now = Date.now()) => toDate(time) < toDate(now);
/**
 * Tells whether a date is after the current time.
 * @param time Date to check.
 * @param now Time to compare with, the current time by default.
 * @returns True when the date is in the future.
 * @throws {RangeError} When a date is not valid.
 */
export const isFuture = (time, now = Date.now()) => toDate(time) > toDate(now);
/**
 * Tells whether an expiry date has been reached. The exact moment of expiry counts as expired.
 * @param expiredAt Expiry date to check.
 * @param now Time to compare with, the current time by default.
 * @returns True when the date has expired.
 * @throws {RangeError} When a date is not valid.
 */
export const isExpired = (expiredAt, now = Date.now()) => !isFuture(expiredAt, now);
