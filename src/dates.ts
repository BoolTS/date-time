import type { TDateInput } from "./types.js";

/**
 * Copies a date, or reads it from a text or a timestamp. The input is never changed.
 * @param input Date, text which `Date` can read, or timestamp in milliseconds.
 * @returns A new date.
 * @throws {RangeError} When the input is not a valid date.
 */
export const toDate = (input: TDateInput): Date => {
    const date = new Date(input);

    if (Number.isNaN(date.getTime())) {
        throw new RangeError(`Invalid date: ${String(input)}`);
    }

    return date;
};

/**
 * Tells whether an input is a valid date. It never throws.
 * @param input Date, text or timestamp to check.
 * @returns True when the other functions accept the input.
 */
export const isValid = (input: TDateInput): boolean => !Number.isNaN(new Date(input).getTime());

/**
 * Reads the parts of a date as numbers.
 * @param date Date to read.
 * @param isUTC Reads the parts in UTC instead of the time zone of the machine.
 * @returns The parts, with months counted from 1.
 */
export const readParts = (date: Date, isUTC: boolean) =>
    isUTC
        ? {
              year: date.getUTCFullYear(),
              month: date.getUTCMonth() + 1,
              date: date.getUTCDate(),
              hours: date.getUTCHours(),
              minutes: date.getUTCMinutes(),
              seconds: date.getUTCSeconds(),
              milliseconds: date.getUTCMilliseconds()
          }
        : {
              year: date.getFullYear(),
              month: date.getMonth() + 1,
              date: date.getDate(),
              hours: date.getHours(),
              minutes: date.getMinutes(),
              seconds: date.getSeconds(),
              milliseconds: date.getMilliseconds()
          };

/**
 * Writes a number with zeros in front.
 * @param value Number to write.
 * @param length Least number of digits.
 * @returns The padded text.
 */
export const pad = (value: number, length: number = 2): string => String(value).padStart(length, "0");
