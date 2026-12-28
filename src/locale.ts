import type { TDateInput, TFormatLocaleOptions, TTimeAgoOptions } from "./types.js";

import { toDate } from "./dates.js";
import { countMonths } from "./math.js";

const MAX_CACHED_FORMATTERS = 100;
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

const dateFormatters = new Map<string, Intl.DateTimeFormat>();
const relativeFormatters = new Map<string, Intl.RelativeTimeFormat>();

/**
 * Gets a formatter from a cache, because creating one is far slower than using it. The oldest
 * formatter leaves a full cache, so locales sent by users can not fill the memory.
 * @param cache Cache to look in.
 * @param key Key of the formatter.
 * @param create Creates the formatter when the cache does not have it.
 * @returns The formatter.
 */
const getCached = <TFormatter>(cache: Map<string, TFormatter>, key: string, create: () => TFormatter): TFormatter => {
    const cached = cache.get(key);

    if (cached !== undefined) {
        return cached;
    }

    const formatter = create();
    const oldestKey = cache.keys().next().value;

    if (cache.size >= MAX_CACHED_FORMATTERS && oldestKey !== undefined) {
        cache.delete(oldestKey);
    }

    cache.set(key, formatter);

    return formatter;
};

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
