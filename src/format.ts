import type { TDateFormat, TDateInput, TFormatOptions, TSplitTimeOptions, TTimeParts } from "./types.js";

import { pad, toDate } from "./dates.js";
import { EDateFormat } from "./patterns.js";
import { TOKENS } from "./tokens.js";
import { getOffset, readParts, resolveTimeZone } from "./zones.js";

/**
 * Splits a date into its parts.
 * @param options What to split and how.
 * @param options.dateData Date to split, the current time by default.
 * @param options.isUTC Reads the parts in UTC instead of the time zone of the machine.
 * @param options.timeZone Reads the parts in this time zone. It comes before `isUTC`.
 * @param options.isString Returns texts, with zeros in front, instead of numbers.
 * @returns The parts, with months counted from 1, and the date they come from.
 * @throws {RangeError} When the date or the time zone is not valid.
 */
export const splitTime = <TIsString extends boolean = false>({
    dateData = new Date(),
    isUTC = false,
    timeZone,
    isString
}: TSplitTimeOptions<TIsString> = {}): TTimeParts<TIsString> => {
    const date = toDate(dateData);
    const source = dateData instanceof Date ? dateData : date;
    const parts = readParts(date, resolveTimeZone(isUTC, timeZone));

    return (
        isString
            ? {
                  source,
                  year: String(parts.year),
                  month: pad(parts.month),
                  date: pad(parts.date),
                  hours: pad(parts.hours),
                  minutes: pad(parts.minutes),
                  seconds: pad(parts.seconds),
                  milliseconds: pad(parts.milliseconds, 3)
              }
            : { source, ...parts }
    ) as TTimeParts<TIsString>;
};

/**
 * Writes the offset of a time zone.
 * @param offset Offset from UTC in minutes.
 * @returns The text, such as `+07:00`.
 */
const formatOffset = (offset: number): string => {
    const distance = Math.abs(offset);

    return `${offset < 0 ? "-" : "+"}${pad(Math.floor(distance / 60))}:${pad(distance % 60)}`;
};

/**
 * Writes a date with a pattern. The tokens are `YYYY`, `YY`, `MM`, `M`, `DD`, `D`, `HH`, `H`, `hh`,
 * `h`, `mm`, `m`, `ss`, `s`, `SSS`, `A` (AM or PM) and `Z` (offset, such as `+07:00`). Text in square brackets is written as it is.
 * @param time Date to write.
 * @param pattern Pattern to follow: a member of `EDateFormat`, or any text with tokens.
 * @param options How to read the date.
 * @param options.isUTC Writes the date in UTC instead of the time zone of the machine.
 * @param options.timeZone Writes the date in this time zone. It comes before `isUTC`.
 * @returns The date text.
 * @throws {RangeError} When the date or the time zone is not valid.
 */
export const format = (
    time: TDateInput,
    pattern: TDateFormat = EDateFormat.dateTime,
    { isUTC = false, timeZone }: TFormatOptions = {}
): string => {
    const source = toDate(time);
    const zone = resolveTimeZone(isUTC, timeZone);
    const { year, month, date, hours, minutes, seconds, milliseconds } = readParts(source, zone);
    const hoursOfHalfDay = hours % 12 || 12;

    return pattern.replace(TOKENS, (token: string, literal: string | undefined) => {
        if (literal !== undefined) {
            return literal;
        }

        switch (token) {
            case "YYYY":
                return pad(year, 4);
            case "YY":
                return pad(year % 100);
            case "MM":
                return pad(month);
            case "M":
                return String(month);
            case "DD":
                return pad(date);
            case "D":
                return String(date);
            case "HH":
                return pad(hours);
            case "H":
                return String(hours);
            case "hh":
                return pad(hoursOfHalfDay);
            case "h":
                return String(hoursOfHalfDay);
            case "mm":
                return pad(minutes);
            case "m":
                return String(minutes);
            case "ss":
                return pad(seconds);
            case "s":
                return String(seconds);
            case "SSS":
                return pad(milliseconds, 3);
            case "A":
                return hours < 12 ? "AM" : "PM";
            case "Z":
                return formatOffset(getOffset(zone, source));
            default:
                return token;
        }
    });
};

/**
 * Writes a date as the value of `<input type="date">`.
 * @param time Date to write.
 * @param options How to read the date, as in `format`.
 * @returns The text, such as `2026-01-31`.
 * @throws {RangeError} When the date or the time zone is not valid.
 */
export const toDateInput = (time: TDateInput, options: TFormatOptions = {}): string => format(time, EDateFormat.date, options);

/**
 * Writes a date as the value of `<input type="datetime-local">`.
 * @param time Date to write.
 * @param options How to read the date, as in `format`.
 * @returns The text, such as `2026-01-31T09:05`.
 * @throws {RangeError} When the date or the time zone is not valid.
 */
export const toDateTimeInput = (time: TDateInput, options: TFormatOptions = {}): string =>
    format(time, EDateFormat.dateTimeInput, options);
