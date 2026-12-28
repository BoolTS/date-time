import type { TDateInput, TDurationUnit, TFormatDurationOptions, TFormatLocaleOptions, TTimeAgoOptions } from "./types.js";

import { getCached } from "./cache.js";
import { toDate } from "./dates.js";
import { diff, toMs } from "./math.js";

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

const RELATIVE_UNITS = {
    year: "year",
    month: "month",
    day: "day",
    hours: "hour",
    minutes: "minute",
    seconds: "second"
} as const;

const DURATION_UNITS: ReadonlyArray<{ unit: TDurationUnit; name: string }> = [
    { unit: "day", name: "day" },
    { unit: "hours", name: "hour" },
    { unit: "minutes", name: "minute" },
    { unit: "seconds", name: "second" },
    { unit: "milliseconds", name: "millisecond" },
    { unit: "miliseconds", name: "millisecond" }
];

const DEFAULT_DURATION_UNITS: ReadonlyArray<TDurationUnit> = ["day", "hours", "minutes", "seconds", "milliseconds"];

const durationFormatters = new Map<string, Intl.NumberFormat>();
const dateFormatters = new Map<string, Intl.DateTimeFormat>();
const relativeFormatters = new Map<string, Intl.RelativeTimeFormat>();

/**
 * Writes a relative time in a language.
 * @param value Amount, negative for the past.
 * @param unit Unit of the amount.
 * @param locale Language to write in.
 * @returns The text, such as `5 minutes ago`, or `now` for 0 seconds.
 */
const formatRelative = (value: number, unit: Intl.RelativeTimeFormatUnit, locale: string | undefined): string => {
    const numeric = value === 0 && unit === "second" ? "auto" : "always";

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
 * Tells how long ago a date was, or how far away it is, in the largest whole unit or a chosen one.
 * @param time Date to describe.
 * @param options How to describe it.
 * @param options.locale Language to write in, the one of the machine by default.
 * @param options.now Time to compare with, the current time by default.
 * @param options.unit Unit to write in, such as `day` for `45 days ago`.
 * @param options.timeZone Time zone of the calendar, the one of the machine by default.
 * @returns The text, such as `5 minutes ago`, `in 2 days` or `now`.
 * @throws {RangeError} When a date, the unit, the time zone or the language is not valid.
 */
export const timeAgo = (time: TDateInput, { locale, now = Date.now(), unit, timeZone }: TTimeAgoOptions = {}): string => {
    const from = toDate(now);
    const seconds = Math.round((toDate(time).getTime() - from.getTime()) / 1000);
    const target = new Date(from.getTime() + seconds * 1000);
    const units = ["year", "month", "day", "hours", "minutes"] as const;
    const shownUnit = unit ?? units.find((name) => diff(from, target, name, { timeZone }) !== 0) ?? "seconds";

    if (!Object.hasOwn(RELATIVE_UNITS, shownUnit)) {
        throw new RangeError(`Invalid time unit: ${String(shownUnit)}`);
    }

    const value = diff(from, target, shownUnit, { timeZone });
    const signedValue = value === 0 && seconds < 0 ? -0 : value;

    return formatRelative(signedValue, RELATIVE_UNITS[shownUnit], locale);
};

/**
 * Writes a duration in a language, from its largest unit. Parts which are 0 are left out, and what is
 * smaller than the last shown unit is cut off.
 * @param duration Duration in milliseconds. A negative one starts with a minus sign.
 * @param options How to write it.
 * @param options.locale Language to write in, the one of the machine by default.
 * @param options.units Units to write in, in any order, such as `["hours", "minutes"]`. All by default.
 * @param options.maxUnits Number of units to cover, counted from the largest one: all of `units` when
 * given, otherwise 2.
 * @param options.unitDisplay Length of the unit names: `long`, `short` or `narrow`.
 * @returns The text, such as `1 hr 5 min`.
 * @throws {RangeError} When the duration, the units, their number or the language is not valid.
 */
export const formatDuration = (
    duration: number,
    { locale, units, maxUnits = units?.length ?? 2, unitDisplay = "short" }: TFormatDurationOptions = {}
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
    const givenUnits = units ?? DEFAULT_DURATION_UNITS;
    const shownUnits = DURATION_UNITS.filter(({ unit }) => givenUnits.includes(unit));
    const largestIndex = shownUnits.findIndex(({ unit }) => rest >= toMs(1, unit));

    if (shownUnits.length === 0 || shownUnits.length < new Set(givenUnits).size) {
        throw new RangeError(`Invalid duration units: ${givenUnits.join(", ")}`);
    }

    if (largestIndex === -1) {
        return formatPart(0, units ? (shownUnits.at(-1)?.name ?? "second") : "second");
    }

    const texts: Array<string> = [];

    for (const { unit, name } of shownUnits.slice(largestIndex, largestIndex + maxUnits)) {
        const size = toMs(1, unit);
        const value = Math.floor(rest / size);

        rest %= size;

        if (value > 0) {
            texts.push(formatPart(value, name));
        }
    }

    return `${duration < 0 ? "-" : ""}${texts.join(" ")}`;
};
