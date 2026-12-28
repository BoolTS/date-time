import type { TDateInput, TDurationUnit, TTimeUnit } from "./types.js";

import { toDate } from "./dates.js";
import { ETimeUnit } from "./units.js";

const SECOND_IN_MS = 1000;
const MINUTE_IN_MS = 60 * SECOND_IN_MS;
const HOUR_IN_MS = 60 * MINUTE_IN_MS;
const DAY_IN_MS = 24 * HOUR_IN_MS;

const UNITS_IN_MS: Readonly<Record<string, number>> = {
    [ETimeUnit.day]: DAY_IN_MS,
    [ETimeUnit.hours]: HOUR_IN_MS,
    [ETimeUnit.minutes]: MINUTE_IN_MS,
    [ETimeUnit.seconds]: SECOND_IN_MS,
    [ETimeUnit.milliseconds]: 1,
    [ETimeUnit.miliseconds]: 1
};

/**
 * Moves a date by whole months. A day which the target month does not have becomes its last day,
 * so January 31 plus one month is the last day of February.
 * @param date Date to move. It is changed in place.
 * @param months Number of months, negative to go back.
 */
const moveMonths = (date: Date, months: number): void => {
    const day = date.getDate();

    date.setMonth(date.getMonth() + months);

    if (date.getDate() !== day) {
        date.setDate(0);
    }
};

/**
 * Adds an amount of time to a date. Years, months and days follow the local calendar and keep the
 * time of day. Smaller units add an exact duration, also across daylight saving changes.
 * @param time Date to start from. It is not changed.
 * @param value Amount to add, negative to go back. Years, months and days use its whole part.
 * @param unit Unit of the amount.
 * @returns A new date.
 * @throws {RangeError} When the date, the amount or the unit is not valid.
 */
export const add = (time: TDateInput, value: number, unit: TTimeUnit = ETimeUnit.day): Date => {
    const date = toDate(time);

    switch (unit) {
        case ETimeUnit.year:
            moveMonths(date, Math.trunc(value) * 12);
            break;

        case ETimeUnit.month:
            moveMonths(date, Math.trunc(value));
            break;

        case ETimeUnit.day:
            date.setDate(date.getDate() + Math.trunc(value));
            break;

        case ETimeUnit.hours:
            date.setTime(date.getTime() + value * HOUR_IN_MS);
            break;

        case ETimeUnit.minutes:
            date.setTime(date.getTime() + value * MINUTE_IN_MS);
            break;

        case ETimeUnit.seconds:
            date.setTime(date.getTime() + value * SECOND_IN_MS);
            break;

        case ETimeUnit.milliseconds:
        case ETimeUnit.miliseconds:
            date.setTime(date.getTime() + value);
            break;

        default:
            throw new RangeError(`Invalid time unit: ${String(unit)}`);
    }

    if (Number.isNaN(date.getTime())) {
        throw new RangeError(`Invalid amount of time: ${value}`);
    }

    return date;
};

/**
 * Takes an amount of time away from a date, with the rules of `add`.
 * @param time Date to start from. It is not changed.
 * @param value Amount to take away.
 * @param unit Unit of the amount.
 * @returns A new date.
 * @throws {RangeError} When the date, the amount or the unit is not valid.
 */
export const subtract = (time: TDateInput, value: number, unit: TTimeUnit = ETimeUnit.day): Date => add(time, -value, unit);

/**
 * Adds an amount of time to the current time.
 * @param value Amount to add, negative for a date in the past.
 * @param unit Unit of the amount.
 * @returns A new date.
 * @throws {RangeError} When the amount or the unit is not valid.
 */
export const fromNow = (value: number, unit: TTimeUnit = ETimeUnit.day): Date => add(new Date(), value, unit);

/**
 * Finds the first moment of the year, month, day, hour, minute or second of a date, in the time
 * zone of the machine.
 * @param time Date to look at. It is not changed.
 * @param unit Unit to go to the start of.
 * @returns A new date.
 * @throws {RangeError} When the date or the unit is not valid.
 */
export const startOf = (time: TDateInput, unit: TTimeUnit = ETimeUnit.day): Date => {
    const date = toDate(time);

    switch (unit) {
        case ETimeUnit.year:
            date.setMonth(0, 1);
            date.setHours(0, 0, 0, 0);
            break;

        case ETimeUnit.month:
            date.setDate(1);
            date.setHours(0, 0, 0, 0);
            break;

        case ETimeUnit.day:
            date.setHours(0, 0, 0, 0);
            break;

        case ETimeUnit.hours:
            date.setTime(
                date.getTime() - date.getMinutes() * MINUTE_IN_MS - date.getSeconds() * SECOND_IN_MS - date.getMilliseconds()
            );
            break;

        case ETimeUnit.minutes:
            date.setTime(date.getTime() - date.getSeconds() * SECOND_IN_MS - date.getMilliseconds());
            break;

        case ETimeUnit.seconds:
            date.setTime(date.getTime() - date.getMilliseconds());
            break;

        case ETimeUnit.milliseconds:
        case ETimeUnit.miliseconds:
            break;

        default:
            throw new RangeError(`Invalid time unit: ${String(unit)}`);
    }

    return date;
};

/**
 * Finds the last millisecond of the year, month, day, hour, minute or second of a date, in the time
 * zone of the machine.
 * @param time Date to look at. It is not changed.
 * @param unit Unit to go to the end of.
 * @returns A new date.
 * @throws {RangeError} When the date or the unit is not valid.
 */
export const endOf = (time: TDateInput, unit: TTimeUnit = ETimeUnit.day): Date => {
    const nextStart = startOf(add(startOf(time, unit), 1, unit), unit);

    return new Date(nextStart.getTime() - 1);
};

/**
 * Counts the whole calendar months between two dates.
 * @param from Date to count from.
 * @param to Date to count to.
 * @returns The number of months, negative when `to` is before `from`.
 */
export const countMonths = (from: Date, to: Date): number => {
    if (to < from) {
        return 0 - countMonths(to, from);
    }

    const months = (to.getFullYear() - from.getFullYear()) * 12 + to.getMonth() - from.getMonth();

    return add(from, months, ETimeUnit.month) > to ? months - 1 : months;
};

/**
 * Counts the whole calendar days between two dates. A day may last 23 or 25 hours when daylight
 * saving time changes.
 * @param from Date to count from.
 * @param to Date to count to.
 * @returns The number of days, negative when `to` is before `from`.
 */
const countDays = (from: Date, to: Date): number => {
    if (to < from) {
        return 0 - countDays(to, from);
    }

    const days = Math.round((startOf(to, ETimeUnit.day).getTime() - startOf(from, ETimeUnit.day).getTime()) / DAY_IN_MS);

    return add(from, days, ETimeUnit.day) > to ? days - 1 : days;
};

/**
 * Gets the length of a unit.
 * @param unit Unit with a fixed length.
 * @returns The number of milliseconds.
 * @throws {RangeError} When the unit is unknown or has no fixed length, such as a month.
 */
const getUnitInMs = (unit: TTimeUnit): number => {
    const size = Object.hasOwn(UNITS_IN_MS, unit) ? UNITS_IN_MS[unit] : undefined;

    if (size === undefined) {
        throw new RangeError(`Invalid duration unit: ${String(unit)}`);
    }

    return size;
};

/**
 * Turns an amount of time into milliseconds. A day counts as 24 hours. Years and months have no
 * fixed length, so they are not accepted.
 * @param value Amount of time.
 * @param unit Unit of the amount.
 * @returns The number of milliseconds.
 * @throws {RangeError} When the amount or the unit is not valid.
 */
export const toMs = (value: number, unit: TDurationUnit): number => {
    if (!Number.isFinite(value)) {
        throw new RangeError(`Invalid amount of time: ${value}`);
    }

    return value * getUnitInMs(unit);
};

/**
 * Counts the whole units from one date to another. Years, months and days follow the local calendar.
 * @param from Date to count from.
 * @param to Date to count to.
 * @param unit Unit to count.
 * @returns The number of units without its fraction, negative when `to` is before `from`.
 * @throws {RangeError} When a date or the unit is not valid.
 */
export const diff = (from: TDateInput, to: TDateInput, unit: TTimeUnit = ETimeUnit.day): number => {
    const start = toDate(from);
    const end = toDate(to);

    switch (unit) {
        case ETimeUnit.year:
            return Math.trunc(countMonths(start, end) / 12) + 0;

        case ETimeUnit.month:
            return countMonths(start, end);

        case ETimeUnit.day:
            return countDays(start, end);

        default:
            return Math.trunc((end.getTime() - start.getTime()) / getUnitInMs(unit)) + 0;
    }
};
