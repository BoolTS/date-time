import type { TDateInput } from "./types.cjs";
export type TParts = {
    year: number;
    month: number;
    date: number;
    hours: number;
    minutes: number;
    seconds: number;
    milliseconds: number;
};
/**
 * Chooses the time zone of functions which also have an `isUTC` option.
 * @param isUTC Asks for UTC.
 * @param timeZone Name of the time zone. It comes before `isUTC`.
 * @returns The name of the time zone, or undefined for the one of the machine.
 */
export declare const resolveTimeZone: (isUTC: boolean, timeZone: string | undefined) => string | undefined;
/**
 * Turns parts into a timestamp as if they were in UTC. Parts out of range move the larger ones.
 * @param parts Parts to read, with months counted from 1.
 * @returns The timestamp, or `NaN` when it is out of the range of `Date`.
 */
export declare const toUTCTime: ({ year, month, date, hours, minutes, seconds, milliseconds }: TParts) => number;
/**
 * Counts the days of a month.
 * @param year Year of the month.
 * @param month Month, counted from 1. A month out of range moves the year.
 * @returns The number of days.
 */
export declare const getDaysInMonth: (year: number, month: number) => number;
/**
 * Reads the parts of a date as numbers.
 * @param date Date to read.
 * @param timeZone Name of the time zone, the one of the machine by default.
 * @returns The parts, with months counted from 1.
 * @throws {RangeError} When the time zone is unknown.
 */
export declare const readParts: (date: Date, timeZone?: string) => TParts;
/**
 * Finds the moment when a time zone shows some parts, with the rules of `Date`: a time which a
 * daylight saving change skips moves forward, and a repeated time is its first occurrence.
 * @param parts Parts to find, with months counted from 1. Parts out of range move the larger ones.
 * @param timeZone Name of the time zone, the one of the machine by default.
 * @returns The date.
 * @throws {RangeError} When the date is out of range or the time zone is unknown.
 */
export declare const fromParts: (parts: TParts, timeZone?: string) => Date;
/**
 * Gets how many minutes a time zone is ahead of UTC. The value can change during the year.
 * @param timeZone Name of the time zone, such as `Asia/Ho_Chi_Minh`, or undefined for the one of the
 * machine.
 * @param time Moment to look at, the current time by default.
 * @returns The offset in minutes, such as 420 for UTC+7, negative west of UTC.
 * @throws {RangeError} When the date is not valid or the time zone is unknown.
 */
export declare const getOffset: (timeZone?: string, time?: TDateInput) => number;
/**
 * Tells whether the runtime knows a time zone. It never throws.
 * @param timeZone Name to check.
 * @returns True when the name can be used as a `timeZone` option.
 */
export declare const isTimeZone: (timeZone: string) => boolean;
