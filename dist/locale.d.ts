import type { TDateInput, TFormatLocaleOptions, TTimeAgoOptions } from "./types.js";
/**
 * Writes a date the way a language does. Without a field such as `year` or `dateStyle`, it shows the
 * day, month, year, hours and minutes on a 24-hour clock.
 * @param time Date to write.
 * @param options Options of `Intl.DateTimeFormat`, such as `timeZone`, with the language.
 * @param options.locale Language to write in, the one of the machine by default.
 * @returns The date text.
 * @throws {RangeError} When the date, the language or an option is not valid.
 */
export declare const formatLocale: (time: TDateInput, { locale, ...options }?: TFormatLocaleOptions) => string;
/**
 * Tells how long ago a date was, or how far away it is, in the largest whole unit.
 * @param time Date to describe.
 * @param options How to describe it.
 * @param options.locale Language to write in, the one of the machine by default.
 * @param options.now Time to compare with, the current time by default.
 * @returns The text, such as `5 minutes ago`, `in 2 days` or `now`.
 * @throws {RangeError} When a date or the language is not valid.
 */
export declare const timeAgo: (time: TDateInput, { locale, now }?: TTimeAgoOptions) => string;
