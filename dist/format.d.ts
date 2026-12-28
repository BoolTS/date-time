import type { TDateFormat, TDateInput, TFormatOptions, TSplitTimeOptions, TTimeParts } from "./types.js";
/**
 * Splits a date into its parts.
 * @param options What to split and how.
 * @param options.dateData Date to split, the current time by default.
 * @param options.isUTC Reads the parts in UTC instead of the time zone of the machine.
 * @param options.isString Returns texts, with zeros in front, instead of numbers.
 * @returns The parts, with months counted from 1, and the date they come from.
 * @throws {RangeError} When the date is not valid.
 */
export declare const splitTime: <TIsString extends boolean = false>({ dateData, isUTC, isString }?: TSplitTimeOptions<TIsString>) => TTimeParts<TIsString>;
/**
 * Writes a date with a pattern. The tokens are `YYYY`, `YY`, `MM`, `M`, `DD`, `D`, `HH`, `H`, `hh`,
 * `h`, `mm`, `m`, `ss`, `s`, `SSS` and `A` (AM or PM). Text in square brackets is written as it is.
 * @param time Date to write.
 * @param pattern Pattern to follow: a member of `EDateFormat`, or any text with tokens.
 * @param options How to read the date.
 * @param options.isUTC Writes the date in UTC instead of the time zone of the machine.
 * @returns The date text.
 * @throws {RangeError} When the date is not valid.
 */
export declare const format: (time: TDateInput, pattern?: TDateFormat, { isUTC }?: TFormatOptions) => string;
/**
 * Writes a date as the value of `<input type="date">`, in the time zone of the machine.
 * @param time Date to write.
 * @returns The text, such as `2026-01-31`.
 * @throws {RangeError} When the date is not valid.
 */
export declare const toDateInput: (time: TDateInput) => string;
/**
 * Writes a date as the value of `<input type="datetime-local">`, in the time zone of the machine.
 * @param time Date to write.
 * @returns The text, such as `2026-01-31T09:05`.
 * @throws {RangeError} When the date is not valid.
 */
export declare const toDateTimeInput: (time: TDateInput) => string;
