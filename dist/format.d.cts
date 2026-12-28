import type { TDateFormat, TDateInput, TFormatOptions, TSplitTimeOptions, TTimeParts } from "./types.cjs";
/**
 * Splits a date into its parts.
 * @param options What to split and how.
 * @param options.dateData Date to split, the current time by default.
 * @param options.isUTC Reads the parts in UTC instead of the time zone of the machine.
 * @param options.timeZone Reads the parts in this time zone. It comes before `isUTC`.
 * @param options.isString Returns texts, with zeros in front, instead of numbers.
 * @returns The parts, with months counted from 1, and the date they come from.
 * @throws {RangeError} When the date or the time zone is not valid.
 */
export declare const splitTime: <TIsString extends boolean = false>({ dateData, isUTC, timeZone, isString }?: TSplitTimeOptions<TIsString>) => TTimeParts<TIsString>;
/**
 * Writes a date with a pattern. The tokens are `YYYY`, `YY`, `MM`, `M`, `DD`, `D`, `HH`, `H`, `hh`,
 * `h`, `mm`, `m`, `ss`, `s`, `SSS`, `A` (AM or PM) and `Z` (offset, such as `+07:00`). Text in square brackets is written as it is.
 * @param time Date to write.
 * @param pattern Pattern to follow: a member of `EDateFormat`, or any text with tokens.
 * @param options How to read the date.
 * @param options.isUTC Writes the date in UTC instead of the time zone of the machine.
 * @param options.timeZone Writes the date in this time zone. It comes before `isUTC`.
 * @returns The date text.
 * @throws {RangeError} When the date or the time zone is not valid.
 */
export declare const format: (time: TDateInput, pattern?: TDateFormat, { isUTC, timeZone }?: TFormatOptions) => string;
/**
 * Writes a date as the value of `<input type="date">`.
 * @param time Date to write.
 * @param options How to read the date, as in `format`.
 * @returns The text, such as `2026-01-31`.
 * @throws {RangeError} When the date or the time zone is not valid.
 */
export declare const toDateInput: (time: TDateInput, options?: TFormatOptions) => string;
/**
 * Writes a date as the value of `<input type="datetime-local">`.
 * @param time Date to write.
 * @param options How to read the date, as in `format`.
 * @returns The text, such as `2026-01-31T09:05`.
 * @throws {RangeError} When the date or the time zone is not valid.
 */
export declare const toDateTimeInput: (time: TDateInput, options?: TFormatOptions) => string;
