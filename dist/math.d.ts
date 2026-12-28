import type { TDateInput, TDurationUnit, TTimeUnit } from "./types.js";
/**
 * Adds an amount of time to a date. Years, months and days follow the local calendar and keep the
 * time of day. Smaller units add an exact duration, also across daylight saving changes.
 * @param time Date to start from. It is not changed.
 * @param value Amount to add, negative to go back. Years, months and days use its whole part.
 * @param unit Unit of the amount.
 * @returns A new date.
 * @throws {RangeError} When the date, the amount or the unit is not valid.
 */
export declare const add: (time: TDateInput, value: number, unit?: TTimeUnit) => Date;
/**
 * Takes an amount of time away from a date, with the rules of `add`.
 * @param time Date to start from. It is not changed.
 * @param value Amount to take away.
 * @param unit Unit of the amount.
 * @returns A new date.
 * @throws {RangeError} When the date, the amount or the unit is not valid.
 */
export declare const subtract: (time: TDateInput, value: number, unit?: TTimeUnit) => Date;
/**
 * Adds an amount of time to the current time.
 * @param value Amount to add, negative for a date in the past.
 * @param unit Unit of the amount.
 * @returns A new date.
 * @throws {RangeError} When the amount or the unit is not valid.
 */
export declare const fromNow: (value: number, unit?: TTimeUnit) => Date;
/**
 * Finds the first moment of the year, month, day, hour, minute or second of a date, in the time
 * zone of the machine.
 * @param time Date to look at. It is not changed.
 * @param unit Unit to go to the start of.
 * @returns A new date.
 * @throws {RangeError} When the date or the unit is not valid.
 */
export declare const startOf: (time: TDateInput, unit?: TTimeUnit) => Date;
/**
 * Finds the last millisecond of the year, month, day, hour, minute or second of a date, in the time
 * zone of the machine.
 * @param time Date to look at. It is not changed.
 * @param unit Unit to go to the end of.
 * @returns A new date.
 * @throws {RangeError} When the date or the unit is not valid.
 */
export declare const endOf: (time: TDateInput, unit?: TTimeUnit) => Date;
/**
 * Counts the whole calendar months between two dates.
 * @param from Date to count from.
 * @param to Date to count to.
 * @returns The number of months, negative when `to` is before `from`.
 */
export declare const countMonths: (from: Date, to: Date) => number;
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
 * Counts the whole units from one date to another. Years, months and days follow the local calendar.
 * @param from Date to count from.
 * @param to Date to count to.
 * @param unit Unit to count.
 * @returns The number of units without its fraction, negative when `to` is before `from`.
 * @throws {RangeError} When a date or the unit is not valid.
 */
export declare const diff: (from: TDateInput, to: TDateInput, unit?: TTimeUnit) => number;
