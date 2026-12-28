import type { TDateInput } from "./types.js";

import { getCached } from "./cache.js";
import { toDate } from "./dates.js";

export type TParts = {
    year: number;
    month: number;
    date: number;
    hours: number;
    minutes: number;
    seconds: number;
    milliseconds: number;
};

const UTC = "UTC";
const MINUTE_IN_MS = 60_000;
const DAY_IN_MS = 86_400_000;

const formatters = new Map<string, Intl.DateTimeFormat>();

/**
 * Gets the formatter which reads the parts of a date in a time zone.
 * @param timeZone Name of the time zone.
 * @returns The formatter.
 * @throws {RangeError} When the time zone is unknown.
 */
const getZoneFormatter = (timeZone: string): Intl.DateTimeFormat =>
    getCached(
        formatters,
        timeZone,
        () =>
            new Intl.DateTimeFormat("en-US", {
                timeZone,
                era: "short",
                year: "numeric",
                month: "numeric",
                day: "numeric",
                hour: "numeric",
                minute: "numeric",
                second: "numeric",
                hourCycle: "h23"
            })
    );

/**
 * Chooses the time zone of functions which also have an `isUTC` option.
 * @param isUTC Asks for UTC.
 * @param timeZone Name of the time zone. It comes before `isUTC`.
 * @returns The name of the time zone, or undefined for the one of the machine.
 */
export const resolveTimeZone = (isUTC: boolean, timeZone: string | undefined): string | undefined =>
    timeZone ?? (isUTC ? UTC : undefined);

/**
 * Turns parts into a timestamp as if they were in UTC. Parts out of range move the larger ones.
 * @param parts Parts to read, with months counted from 1.
 * @returns The timestamp, or `NaN` when it is out of the range of `Date`.
 */
export const toUTCTime = ({ year, month, date, hours, minutes, seconds, milliseconds }: TParts): number => {
    const result = new Date(0);

    result.setUTCFullYear(year, month - 1, date);

    return result.setUTCHours(hours, minutes, seconds, milliseconds);
};

/**
 * Counts the days of a month.
 * @param year Year of the month.
 * @param month Month, counted from 1. A month out of range moves the year.
 * @returns The number of days.
 */
export const getDaysInMonth = (year: number, month: number): number => {
    const lastDay = new Date(0);

    lastDay.setUTCFullYear(year, month, 0);

    return lastDay.getUTCDate();
};

/**
 * Reads the parts of a date as numbers.
 * @param date Date to read.
 * @param timeZone Name of the time zone, the one of the machine by default.
 * @returns The parts, with months counted from 1.
 * @throws {RangeError} When the time zone is unknown.
 */
export const readParts = (date: Date, timeZone?: string): TParts => {
    if (timeZone === undefined) {
        return {
            year: date.getFullYear(),
            month: date.getMonth() + 1,
            date: date.getDate(),
            hours: date.getHours(),
            minutes: date.getMinutes(),
            seconds: date.getSeconds(),
            milliseconds: date.getMilliseconds()
        };
    }

    if (timeZone === UTC) {
        return {
            year: date.getUTCFullYear(),
            month: date.getUTCMonth() + 1,
            date: date.getUTCDate(),
            hours: date.getUTCHours(),
            minutes: date.getUTCMinutes(),
            seconds: date.getUTCSeconds(),
            milliseconds: date.getUTCMilliseconds()
        };
    }

    const values = new Map<string, string>();

    for (const { type, value } of getZoneFormatter(timeZone).formatToParts(date)) {
        values.set(type, value);
    }

    const year = Number(values.get("year"));

    return {
        year: values.get("era") === "BC" ? 1 - year : year,
        month: Number(values.get("month")),
        date: Number(values.get("day")),
        hours: Number(values.get("hour")),
        minutes: Number(values.get("minute")),
        seconds: Number(values.get("second")),
        milliseconds: date.getUTCMilliseconds()
    };
};

/**
 * Gets how far a time zone is ahead of UTC at a moment.
 * @param time Moment as a timestamp.
 * @param timeZone Name of the time zone, the one of the machine by default.
 * @returns The offset in milliseconds, negative west of UTC.
 * @throws {RangeError} When the moment is not valid or the time zone is unknown.
 */
const getOffsetInMs = (time: number, timeZone?: string): number => toUTCTime(readParts(new Date(time), timeZone)) - time;

/**
 * Finds the moment when a time zone shows some parts, with the rules of `Date`: a time which a
 * daylight saving change skips moves forward, and a repeated time is its first occurrence.
 * @param parts Parts to find, with months counted from 1. Parts out of range move the larger ones.
 * @param timeZone Name of the time zone, the one of the machine by default.
 * @returns The date.
 * @throws {RangeError} When the date is out of range or the time zone is unknown.
 */
export const fromParts = (parts: TParts, timeZone?: string): Date => {
    if (timeZone === undefined) {
        const date = new Date(2000, 0, 1);

        date.setFullYear(parts.year, parts.month - 1, parts.date);
        date.setHours(parts.hours, parts.minutes, parts.seconds, parts.milliseconds);

        return toDate(date);
    }

    const wallTime = toUTCTime(parts);

    if (timeZone === UTC) {
        return toDate(wallTime);
    }

    const offsetBefore = getOffsetInMs(wallTime - DAY_IN_MS, timeZone);
    const offsetAfter = getOffsetInMs(wallTime + DAY_IN_MS, timeZone);
    const offset = [offsetBefore, offsetAfter].find((candidate) => getOffsetInMs(wallTime - candidate, timeZone) === candidate);

    return toDate(wallTime - (offset ?? offsetBefore));
};

/**
 * Gets how many minutes a time zone is ahead of UTC. The value can change during the year.
 * @param timeZone Name of the time zone, such as `Asia/Ho_Chi_Minh`, or undefined for the one of the
 * machine.
 * @param time Moment to look at, the current time by default.
 * @returns The offset in minutes, such as 420 for UTC+7, negative west of UTC.
 * @throws {RangeError} When the date is not valid or the time zone is unknown.
 */
export const getOffset = (timeZone?: string, time: TDateInput = Date.now()): number =>
    Math.trunc(getOffsetInMs(toDate(time).getTime(), timeZone) / MINUTE_IN_MS) + 0;

/**
 * Tells whether the runtime knows a time zone. It never throws.
 * @param timeZone Name to check.
 * @returns True when the name can be used as a `timeZone` option.
 */
export const isTimeZone = (timeZone: string): boolean => {
    try {
        getZoneFormatter(timeZone);

        return true;
    } catch {
        return false;
    }
};
