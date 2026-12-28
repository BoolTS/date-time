import type { TDateInput } from "./types.js";
/**
 * Copies a date, or reads it from a text or a timestamp. The input is never changed.
 * @param input Date, text which `Date` can read, or timestamp in milliseconds.
 * @returns A new date.
 * @throws {RangeError} When the input is not a valid date.
 */
export declare const toDate: (input: TDateInput) => Date;
/**
 * Tells whether an input is a valid date. It never throws.
 * @param input Date, text or timestamp to check.
 * @returns True when the other functions accept the input.
 */
export declare const isValid: (input: TDateInput) => boolean;
/**
 * Reads the parts of a date as numbers.
 * @param date Date to read.
 * @param isUTC Reads the parts in UTC instead of the time zone of the machine.
 * @returns The parts, with months counted from 1.
 */
export declare const readParts: (date: Date, isUTC: boolean) => {
    year: number;
    month: number;
    date: number;
    hours: number;
    minutes: number;
    seconds: number;
    milliseconds: number;
};
/**
 * Writes a number with zeros in front.
 * @param value Number to write.
 * @param length Least number of digits.
 * @returns The padded text.
 */
export declare const pad: (value: number, length?: number) => string;
