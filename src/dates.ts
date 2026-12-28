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
 * Writes a number with zeros in front.
 * @param value Number to write.
 * @param length Least number of digits.
 * @returns The padded text.
 */
export const pad = (value: number, length: number = 2): string => String(value).padStart(length, "0");
