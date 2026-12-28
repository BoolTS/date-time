import type {
    TDateInput,
    TDiffOptions,
    TDiffParts,
    TDiffPartsOptions,
    TDurationUnit,
    TTimeUnit,
    TTimeZoneOptions
} from "./types.js";

import { toDate } from "./dates.js";
import { ETimeUnit } from "./units.js";
import { fromParts, getDaysInMonth, readParts, toUTCTime } from "./zones.js";

const SECOND_IN_MS = 1000;
const MINUTE_IN_MS = 60 * SECOND_IN_MS;
const HOUR_IN_MS = 60 * MINUTE_IN_MS;
const DAY_IN_MS = 24 * HOUR_IN_MS;

const DEFAULT_PART_UNITS = ["year", "month", "day", "hours", "minutes", "seconds"] as const;

const UNITS_BY_SIZE: ReadonlyArray<TTimeUnit> = [...DEFAULT_PART_UNITS, "milliseconds", "miliseconds"];

type TDefaultPartUnit = (typeof DEFAULT_PART_UNITS)[number];

const UNITS_IN_MS: Readonly<Record<string, number>> = {
    [ETimeUnit.day]: DAY_IN_MS,
    [ETimeUnit.hours]: HOUR_IN_MS,
    [ETimeUnit.minutes]: MINUTE_IN_MS,
    [ETimeUnit.seconds]: SECOND_IN_MS,
    [ETimeUnit.milliseconds]: 1,
    [ETimeUnit.miliseconds]: 1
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
        throw new RangeError(`Invalid time unit: ${String(unit)}`);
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
 * Turns milliseconds into another unit, the opposite of `toMs`. A day counts as 24 hours.
 * @param duration Duration in milliseconds.
 * @param unit Unit of the result.
 * @returns The amount with its fraction, such as 1.5 hours.
 * @throws {RangeError} When the duration or the unit is not valid.
 */
export const fromMs = (duration: number, unit: TDurationUnit): number => {
    if (!Number.isFinite(duration)) {
        throw new RangeError(`Invalid duration: ${duration}`);
    }

    return duration / getUnitInMs(unit);
};

/**
 * Moves a date by calendar units and keeps the time of day. A day which the target month does not
 * have becomes its last day.
 * @param date Date to start from.
 * @param months Number of months to add.
 * @param days Number of days to add.
 * @param timeZone Time zone of the calendar.
 * @returns A new date.
 */
const moveCalendar = (date: Date, months: number, days: number, timeZone: string | undefined): Date => {
    const parts = readParts(date, timeZone);
    const month = parts.month + months;
    const day = Math.min(parts.date, getDaysInMonth(parts.year, month));

    return fromParts({ ...parts, month, date: day + days }, timeZone);
};

/**
 * Adds an amount of time to a date. Years, months and days follow the calendar and keep the time of
 * day. Smaller units add an exact duration, also across daylight saving changes.
 * @param time Date to start from. It is not changed.
 * @param value Amount to add, negative to go back. Years, months and days use its whole part.
 * @param unit Unit of the amount.
 * @param options How to follow the calendar.
 * @param options.timeZone Time zone of the calendar, the one of the machine by default.
 * @returns A new date.
 * @throws {RangeError} When the date, the amount, the unit or the time zone is not valid.
 */
export const add = (
    time: TDateInput,
    value: number,
    unit: TTimeUnit = ETimeUnit.day,
    { timeZone }: TTimeZoneOptions = {}
): Date => {
    const date = toDate(time);

    if (!Number.isFinite(value)) {
        throw new RangeError(`Invalid amount of time: ${value}`);
    }

    switch (unit) {
        case ETimeUnit.year:
            return moveCalendar(date, Math.trunc(value) * 12, 0, timeZone);

        case ETimeUnit.month:
            return moveCalendar(date, Math.trunc(value), 0, timeZone);

        case ETimeUnit.day:
            return moveCalendar(date, 0, Math.trunc(value), timeZone);

        default:
            return toDate(date.getTime() + value * getUnitInMs(unit));
    }
};

/**
 * Takes an amount of time away from a date, with the rules of `add`.
 * @param time Date to start from. It is not changed.
 * @param value Amount to take away.
 * @param unit Unit of the amount.
 * @param options How to follow the calendar, as in `add`.
 * @returns A new date.
 * @throws {RangeError} When the date, the amount, the unit or the time zone is not valid.
 */
export const subtract = (
    time: TDateInput,
    value: number,
    unit: TTimeUnit = ETimeUnit.day,
    options: TTimeZoneOptions = {}
): Date => add(time, -value, unit, options);

/**
 * Adds an amount of time to the current time, with the rules of `add`.
 * @param value Amount to add, negative for a date in the past.
 * @param unit Unit of the amount.
 * @param options How to follow the calendar, as in `add`.
 * @returns A new date.
 * @throws {RangeError} When the amount, the unit or the time zone is not valid.
 */
export const fromNow = (value: number, unit: TTimeUnit = ETimeUnit.day, options: TTimeZoneOptions = {}): Date =>
    add(Date.now(), value, unit, options);

/**
 * Finds the first moment of the year, month, day, hour, minute or second of a date.
 * @param time Date to look at. It is not changed.
 * @param unit Unit to go to the start of.
 * @param options How to follow the calendar.
 * @param options.timeZone Time zone of the calendar, the one of the machine by default.
 * @returns A new date.
 * @throws {RangeError} When the date, the unit or the time zone is not valid.
 */
export const startOf = (time: TDateInput, unit: TTimeUnit = ETimeUnit.day, { timeZone }: TTimeZoneOptions = {}): Date => {
    const date = toDate(time);
    const parts = readParts(date, timeZone);
    const { year, month, minutes, seconds, milliseconds } = parts;
    const midnight = { hours: 0, minutes: 0, seconds: 0, milliseconds: 0 };

    switch (unit) {
        case ETimeUnit.year:
            return fromParts({ year, month: 1, date: 1, ...midnight }, timeZone);

        case ETimeUnit.month:
            return fromParts({ year, month, date: 1, ...midnight }, timeZone);

        case ETimeUnit.day:
            return fromParts({ ...parts, ...midnight }, timeZone);

        case ETimeUnit.hours:
            return new Date(date.getTime() - minutes * MINUTE_IN_MS - seconds * SECOND_IN_MS - milliseconds);

        case ETimeUnit.minutes:
            return new Date(date.getTime() - seconds * SECOND_IN_MS - milliseconds);

        case ETimeUnit.seconds:
            return new Date(date.getTime() - milliseconds);

        case ETimeUnit.milliseconds:
        case ETimeUnit.miliseconds:
            return date;

        default:
            throw new RangeError(`Invalid time unit: ${String(unit)}`);
    }
};

/**
 * Finds the last millisecond of the year, month, day, hour, minute or second of a date.
 * @param time Date to look at. It is not changed.
 * @param unit Unit to go to the end of.
 * @param options How to follow the calendar, as in `startOf`.
 * @returns A new date.
 * @throws {RangeError} When the date, the unit or the time zone is not valid.
 */
export const endOf = (time: TDateInput, unit: TTimeUnit = ETimeUnit.day, options: TTimeZoneOptions = {}): Date => {
    const nextStart = startOf(add(startOf(time, unit, options), 1, unit, options), unit, options);

    return new Date(nextStart.getTime() - 1);
};

/**
 * Counts the whole calendar months between two dates.
 * @param from Date to count from.
 * @param to Date to count to.
 * @param timeZone Time zone of the calendar, the one of the machine by default.
 * @returns The number of months, negative when `to` is before `from`.
 */
const countMonths = (from: Date, to: Date, timeZone?: string): number => {
    if (to < from) {
        return 0 - countMonths(to, from, timeZone);
    }

    const start = readParts(from, timeZone);
    const end = readParts(to, timeZone);
    const months = (end.year - start.year) * 12 + end.month - start.month;

    return months > 0 && moveCalendar(from, months, 0, timeZone) > to ? months - 1 : months;
};

/**
 * Counts the whole calendar days between two dates. A day may last 23 or 25 hours when daylight
 * saving time changes.
 * @param from Date to count from.
 * @param to Date to count to.
 * @param timeZone Time zone of the calendar, the one of the machine by default.
 * @returns The number of days, negative when `to` is before `from`.
 */
const countDays = (from: Date, to: Date, timeZone?: string): number => {
    if (to < from) {
        return 0 - countDays(to, from, timeZone);
    }

    const midnight = { hours: 0, minutes: 0, seconds: 0, milliseconds: 0 };
    const firstDay = toUTCTime({ ...readParts(from, timeZone), ...midnight });
    const lastDay = toUTCTime({ ...readParts(to, timeZone), ...midnight });
    const days = (lastDay - firstDay) / DAY_IN_MS;

    return days > 0 && moveCalendar(from, 0, days, timeZone) > to ? days - 1 : days;
};

/**
 * Counts the whole units between two dates.
 * @param from Date to count from.
 * @param to Date to count to.
 * @param unit Unit to count.
 * @param timeZone Time zone of the calendar, the one of the machine by default.
 * @returns The number of units, negative when `to` is before `from`.
 * @throws {RangeError} When the unit is not valid.
 */
const countUnits = (from: Date, to: Date, unit: TTimeUnit, timeZone: string | undefined): number => {
    switch (unit) {
        case ETimeUnit.year:
            return Math.trunc(countMonths(from, to, timeZone) / 12) + 0;

        case ETimeUnit.month:
            return countMonths(from, to, timeZone);

        case ETimeUnit.day:
            return countDays(from, to, timeZone);

        default:
            return Math.trunc((to.getTime() - from.getTime()) / getUnitInMs(unit)) + 0;
    }
};

/**
 * Counts the units from one date to another. Years, months and days follow the calendar.
 * @param from Date to count from.
 * @param to Date to count to.
 * @param unit Unit of the result.
 * @param options How to count.
 * @param options.timeZone Time zone of the calendar, the one of the machine by default.
 * @param options.isDecimal Keeps the fraction, such as 1.5 hours. Without it, the fraction is cut off.
 * @returns The number of units, negative when `to` is before `from`.
 * @throws {RangeError} When a date, the unit or the time zone is not valid.
 */
export const diff = (
    from: TDateInput,
    to: TDateInput,
    unit: TTimeUnit = ETimeUnit.day,
    { timeZone, isDecimal = false }: TDiffOptions = {}
): number => {
    const start = toDate(from);
    const end = toDate(to);

    if (!isDecimal) {
        return countUnits(start, end, unit, timeZone);
    }

    if (end < start) {
        return 0 - diff(end, start, unit, { timeZone, isDecimal });
    }

    const count = countUnits(start, end, unit, timeZone);
    const reached = count === 0 ? start : add(start, count, unit, { timeZone });
    const next = add(start, count + 1, unit, { timeZone });

    return count + (end.getTime() - reached.getTime()) / (next.getTime() - reached.getTime());
};

/**
 * Splits the time between two dates into several units, such as 1 year, 2 months and 3 days. Each
 * unit counts what the larger ones leave.
 * @param from Date to count from.
 * @param to Date to count to.
 * @param options How to split.
 * @param options.units Units of the result, in any order: by default, from `year` to `seconds`.
 * @param options.timeZone Time zone of the calendar, the one of the machine by default.
 * @returns The whole number of each unit, all negative or 0 when `to` is before `from`.
 * @throws {RangeError} When a date, a unit or the time zone is not valid, or there is no unit.
 */
export const diffParts = <TUnit extends TTimeUnit = TDefaultPartUnit>(
    from: TDateInput,
    to: TDateInput,
    { units = DEFAULT_PART_UNITS as ReadonlyArray<TTimeUnit> as ReadonlyArray<TUnit>, timeZone }: TDiffPartsOptions<TUnit> = {}
): TDiffParts<TUnit> => {
    const start = toDate(from);
    const end = toDate(to);
    const isNegative = end < start;
    const target = isNegative ? start : end;
    const unknownUnit = units.find((unit) => !UNITS_BY_SIZE.includes(unit));

    if (units.length === 0 || unknownUnit !== undefined) {
        throw new RangeError(`Invalid time unit: ${String(unknownUnit)}`);
    }

    let reached = isNegative ? end : start;
    const parts: Record<string, number> = {};

    for (const unit of UNITS_BY_SIZE.filter((name) => units.some((given) => given === name))) {
        const count = countUnits(reached, target, unit, timeZone);

        parts[unit] = isNegative ? 0 - count : count;

        if (count > 0) {
            reached = add(reached, count, unit, { timeZone });
        }
    }

    return parts as TDiffParts<TUnit>;
};
