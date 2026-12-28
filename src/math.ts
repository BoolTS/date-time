import type { TDateInput, TTimeUnit } from "./types.js";

import { toDate } from "./dates.js";
import { ETimeUnit } from "./units.js";

const SECOND_IN_MS = 1000;
const MINUTE_IN_MS = 60 * SECOND_IN_MS;
const HOUR_IN_MS = 60 * MINUTE_IN_MS;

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
        return -countMonths(to, from);
    }

    const months = (to.getFullYear() - from.getFullYear()) * 12 + to.getMonth() - from.getMonth();

    return add(from, months, ETimeUnit.month) > to ? months - 1 : months;
};
