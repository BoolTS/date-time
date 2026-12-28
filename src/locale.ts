import type { TDateInput, TFormatDurationOptions, TFormatLocaleOptions, TTimeAgoOptions } from "./types.js";

import { getCached } from "./cache.js";
import { toDate } from "./dates.js";
import { countMonths } from "./math.js";

const MINUTE_IN_SECONDS = 60;
const HOUR_IN_SECONDS = 60 * MINUTE_IN_SECONDS;
const DAY_IN_SECONDS = 24 * HOUR_IN_SECONDS;

const DEFAULT_FIELDS: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
};

const FIELD_NAMES = [
    "dateStyle",
    "timeStyle",
    "weekday",
    "era",
    "year",
    "month",
    "day",
    "dayPeriod",
    "hour",
    "minute",
    "second",
    "fractionalSecondDigits"
] as const satisfies ReadonlyArray<keyof Intl.DateTimeFormatOptions>;

const DURATION_UNITS = [
    { name: "day", size: DAY_IN_SECONDS * 1000 },
    { name: "hour", size: HOUR_IN_SECONDS * 1000 },
    { name: "minute", size: MINUTE_IN_SECONDS * 1000 },
    { name: "second", size: 1000 },
    { name: "millisecond", size: 1 }
] as const;

const durationFormatters = new Map<string, Intl.NumberFormat>();
const dateFormatters = new Map<string, Intl.DateTimeFormat>();
const relativeFormatters = new Map<string, Intl.RelativeTimeFormat>();

/**
 * Writes a relative time in a language.
 * @param value Amount, negative for the past.
 * @param unit Unit of the amount.
 * @param locale Language to write in.
 * @returns The text, such as `5 minutes ago`, or `now` for an amount of 0.
 */
const formatRelative = (value: number, unit: Intl.RelativeTimeFormatUnit, locale: string | undefined): string => {
    const numeric = value === 0 ? "auto" : "always";

    return getCached(
        relativeFormatters,
        `${locale ?? ""}|${numeric}`,
        () => new Intl.RelativeTimeFormat(locale, { numeric })
    ).format(value, unit);
};

/**
 * Writes a date the way a language does. Without a field such as `year` or `dateStyle`, it shows the
 * day, month, year, hours and minutes on a 24-hour clock.
 * @param time Date to write.
 * @param options Options of `Intl.DateTimeFormat`, such as `timeZone`, with the language.
 * @param options.locale Language to write in, the one of the machine by default.
 * @returns The date text.
 * @throws {RangeError} When the date, the language or an option is not valid.
 */
export const formatLocale = (time: TDateInput, { locale, ...options }: TFormatLocaleOptions = {}): string => {
    const hasFields = FIELD_NAMES.some((name) => options[name] !== undefined);
    const fields = hasFields ? options : { ...DEFAULT_FIELDS, ...options };

    return getCached(dateFormatters, JSON.stringify([locale, fields]), () => new Intl.DateTimeFormat(locale, fields)).format(
        toDate(time)
    );
};

/**
 * Tells how long ago a date was, or how far away it is, in the largest whole unit.
 * @param time Date to describe.
 * @param options How to describe it.
 * @param options.locale Language to write in, the one of the machine by default.
 * @param options.now Time to compare with, the current time by default.
 * @returns The text, such as `5 minutes ago`, `in 2 days` or `now`.
 * @throws {RangeError} When a date or the language is not valid.
 */
export const timeAgo = (time: TDateInput, { locale, now = Date.now() }: TTimeAgoOptions = {}): string => {
    const from = toDate(now);
    const seconds = Math.round((toDate(time).getTime() - from.getTime()) / 1000);
    const distance = Math.abs(seconds);

    if (distance < MINUTE_IN_SECONDS) {
        return formatRelative(seconds, "second", locale);
    }

    if (distance < HOUR_IN_SECONDS) {
        return formatRelative(Math.trunc(seconds / MINUTE_IN_SECONDS), "minute", locale);
    }

    if (distance < DAY_IN_SECONDS) {
        return formatRelative(Math.trunc(seconds / HOUR_IN_SECONDS), "hour", locale);
    }

    const months = countMonths(from, new Date(from.getTime() + seconds * 1000));

    if (Math.abs(months) >= 12) {
        return formatRelative(Math.trunc(months / 12), "year", locale);
    }

    if (months !== 0) {
        return formatRelative(months, "month", locale);
    }

    return formatRelative(Math.trunc(seconds / DAY_IN_SECONDS), "day", locale);
};

/**
 * Writes a duration in a language, from its largest unit. Parts which are 0 are left out, and what is
 * smaller than the last shown unit is cut off.
 * @param duration Duration in milliseconds. A negative one starts with a minus sign.
 * @param options How to write it.
 * @param options.locale Language to write in, the one of the machine by default.
 * @param options.maxUnits Number of units to cover, counted from the largest one.
 * @param options.unitDisplay Length of the unit names: `long`, `short` or `narrow`.
 * @returns The text, such as `1 hr 5 min`.
 * @throws {RangeError} When the duration, the number of units or the language is not valid.
 */
export const formatDuration = (
    duration: number,
    { locale, maxUnits = 2, unitDisplay = "short" }: TFormatDurationOptions = {}
): string => {
    if (!Number.isFinite(duration)) {
        throw new RangeError(`Invalid duration: ${duration}`);
    }

    if (!Number.isInteger(maxUnits) || maxUnits < 1) {
        throw new RangeError(`Invalid number of units: ${maxUnits}`);
    }

    /**
     * Writes one part of the duration.
     * @param value Amount of the unit.
     * @param unit Name of the unit.
     * @returns The text, such as `5 min`.
     */
    const formatPart = (value: number, unit: string): string =>
        getCached(
            durationFormatters,
            `${locale ?? ""}|${unitDisplay}|${unit}`,
            () => new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay })
        ).format(value);

    let rest = Math.round(Math.abs(duration));
    const largestIndex = DURATION_UNITS.findIndex(({ size }) => rest >= size);

    if (largestIndex === -1) {
        return formatPart(0, "second");
    }

    const texts: Array<string> = [];

    for (const { name, size } of DURATION_UNITS.slice(largestIndex, largestIndex + maxUnits)) {
        const value = Math.floor(rest / size);

        rest %= size;

        if (value > 0) {
            texts.push(formatPart(value, name));
        }
    }

    return `${duration < 0 ? "-" : ""}${texts.join(" ")}`;
};
