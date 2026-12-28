import type { TDateInput, TDiffOptions, TDiffParts, TDiffPartsOptions, TDurationUnit, TTimeUnit, TTimeZoneOptions } from "./types.cjs";
/**
 * Turns an amount of time into milliseconds. A day counts as 24 hours. Years and months have no
 * fixed length, so they are not accepted.
 * @param value Amount of time.
 * @param unit Unit of the amount.
 * @returns The number of milliseconds.
 * @throws {RangeError} When the amount or the unit is not valid.
 */
export declare const toMs: (value: number, unit: TDurationUnit) => number;
/**
 * Turns milliseconds into another unit, the opposite of `toMs`. A day counts as 24 hours.
 * @param duration Duration in milliseconds.
 * @param unit Unit of the result.
 * @returns The amount with its fraction, such as 1.5 hours.
 * @throws {RangeError} When the duration or the unit is not valid.
 */
export declare const fromMs: (duration: number, unit: TDurationUnit) => number;
/**
 * Adds an amount of time to a date. Years, months and days follow the calendar and keep the time of
 * day. Smaller units add an exact duration, also across daylight saving changes.
 * @param time Date to start from. It is not changed.
 * @param value Amount to add, negative to go back. Years, months and days use its whole part.
 * @param unit Unit of the amount.
 * @param options How to follow the calendar.
 * @param options.timeZone Time zone of the calendar, the one of the machine by default.
 * @returns A new date.
 * @throws {RangeError} When the date, the amount, the unit or the time zone is not valid.
 */
export declare const add: (time: TDateInput, value: number, unit?: TTimeUnit, { timeZone }?: TTimeZoneOptions) => Date;
/**
 * Takes an amount of time away from a date, with the rules of `add`.
 * @param time Date to start from. It is not changed.
 * @param value Amount to take away.
 * @param unit Unit of the amount.
 * @param options How to follow the calendar, as in `add`.
 * @returns A new date.
 * @throws {RangeError} When the date, the amount, the unit or the time zone is not valid.
 */
export declare const subtract: (time: TDateInput, value: number, unit?: TTimeUnit, options?: TTimeZoneOptions) => Date;
/**
 * Adds an amount of time to the current time, with the rules of `add`.
 * @param value Amount to add, negative for a date in the past.
 * @param unit Unit of the amount.
 * @param options How to follow the calendar, as in `add`.
 * @returns A new date.
 * @throws {RangeError} When the amount, the unit or the time zone is not valid.
 */
export declare const fromNow: (value: number, unit?: TTimeUnit, options?: TTimeZoneOptions) => Date;
/**
 * Finds the first moment of the year, month, day, hour, minute or second of a date.
 * @param time Date to look at. It is not changed.
 * @param unit Unit to go to the start of.
 * @param options How to follow the calendar.
 * @param options.timeZone Time zone of the calendar, the one of the machine by default.
 * @returns A new date.
 * @throws {RangeError} When the date, the unit or the time zone is not valid.
 */
export declare const startOf: (time: TDateInput, unit?: TTimeUnit, { timeZone }?: TTimeZoneOptions) => Date;
/**
 * Finds the last millisecond of the year, month, day, hour, minute or second of a date.
 * @param time Date to look at. It is not changed.
 * @param unit Unit to go to the end of.
 * @param options How to follow the calendar, as in `startOf`.
 * @returns A new date.
 * @throws {RangeError} When the date, the unit or the time zone is not valid.
 */
export declare const endOf: (time: TDateInput, unit?: TTimeUnit, options?: TTimeZoneOptions) => Date;
/**
 * Counts the units from one date to another. Years, months and days follow the calendar.
 * @param from Date to count from.
 * @param to Date to count to.
 * @param unit Unit of the result.
 * @param options How to count.
 * @param options.timeZone Time zone of the calendar, the one of the machine by default.
 * @param options.isDecimal Keeps the fraction, such as 1.5 hours. Without it, the fraction is cut off.
 * @returns The number of units, negative when `to` is before `from`.
 * @throws {RangeError} When a date, the unit or the time zone is not valid.
 */
export declare const diff: (from: TDateInput, to: TDateInput, unit?: TTimeUnit, { timeZone, isDecimal }?: TDiffOptions) => number;
/**
 * Splits the time between two dates into several units, such as 1 year, 2 months and 3 days. Each
 * unit counts what the larger ones leave.
 * @param from Date to count from.
 * @param to Date to count to.
 * @param options How to split.
 * @param options.units Units of the result, in any order: by default, from `year` to `seconds`.
 * @param options.timeZone Time zone of the calendar, the one of the machine by default.
 * @returns The whole number of each unit, all negative or 0 when `to` is before `from`.
 * @throws {RangeError} When a date, a unit or the time zone is not valid, or there is no unit.
 */
export declare const diffParts: <TUnit extends TTimeUnit = "year" | "month" | "day" | "hours" | "minutes" | "seconds">(from: TDateInput, to: TDateInput, { units, timeZone }?: TDiffPartsOptions<TUnit>) => TDiffParts<TUnit>;
