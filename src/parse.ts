import type { TDateFormat, TFormatOptions } from "./types.js";

import { getCached } from "./cache.js";
import { readParts } from "./dates.js";
import { EDateFormat } from "./patterns.js";
import { TOKENS } from "./tokens.js";

type TParser = {
    expression: RegExp;
    tokens: ReadonlyArray<string>;
};

const TWO_DIGIT_YEAR_PIVOT = 69;

const TOKEN_EXPRESSIONS: Readonly<Record<string, string>> = {
    YYYY: "(\\d{4})",
    YY: "(\\d{2})",
    MM: "(\\d{2})",
    M: "(\\d{1,2})",
    DD: "(\\d{2})",
    D: "(\\d{1,2})",
    HH: "(\\d{2})",
    H: "(\\d{1,2})",
    hh: "(\\d{2})",
    h: "(\\d{1,2})",
    mm: "(\\d{2})",
    m: "(\\d{1,2})",
    ss: "(\\d{2})",
    s: "(\\d{1,2})",
    SSS: "(\\d{3})",
    A: "([AaPp][Mm])"
};

const parsers = new Map<string, TParser>();

/**
 * Escapes the characters which have a meaning in a regular expression.
 * @param text Text to match as it is.
 * @returns The escaped text.
 */
const escapeText = (text: string): string => text.replace(/[\\^$.*+?()[\]{}|/-]/g, "\\$&");

/**
 * Turns a pattern into a regular expression with one group for each token.
 * @param pattern Pattern to read.
 * @returns The expression and its tokens, in the order of the groups.
 */
const createParser = (pattern: string): TParser => {
    const tokens: Array<string> = [];
    let source = "";
    let position = 0;

    for (const match of pattern.matchAll(TOKENS)) {
        const [token, literal] = match;

        source += escapeText(pattern.slice(position, match.index));
        position = match.index + token.length;

        if (literal !== undefined) {
            source += escapeText(literal);
        } else {
            source += TOKEN_EXPRESSIONS[token];
            tokens.push(token);
        }
    }

    source += escapeText(pattern.slice(position));

    return { expression: new RegExp(`^${source}$`), tokens };
};

/**
 * Reads the year of a token. Two digits mean 1969 to 2068.
 * @param values Values by token.
 * @returns The year, or undefined when the pattern has none.
 */
const readYear = (values: ReadonlyMap<string, string>): number | undefined => {
    const fullYear = values.get("YYYY");
    const shortYear = values.get("YY");

    if (fullYear !== undefined) {
        return Number(fullYear);
    }

    if (shortYear === undefined) {
        return undefined;
    }

    return Number(shortYear) + (Number(shortYear) < TWO_DIGIT_YEAR_PIVOT ? 2000 : 1900);
};

/**
 * Reads the first of some tokens which the pattern has.
 * @param values Values by token.
 * @param tokens Tokens to look for.
 * @returns The number, or undefined when the pattern has none of them.
 */
const readNumber = (values: ReadonlyMap<string, string>, ...tokens: ReadonlyArray<string>): number | undefined => {
    const token = tokens.find((name) => values.has(name));

    return token === undefined ? undefined : Number(values.get(token));
};

/**
 * Reads the hour, from 0 to 23. The 24-hour tokens come first, then the 12-hour ones with `A`.
 * @param values Values by token.
 * @returns The hour, or `NaN` when a 12-hour value is out of range.
 */
const readHours = (values: ReadonlyMap<string, string>): number => {
    const hours = readNumber(values, "HH", "H");
    const hoursOfHalfDay = readNumber(values, "hh", "h");
    const period = values.get("A")?.toUpperCase();

    if (hours !== undefined) {
        return hours;
    }

    if (hoursOfHalfDay === undefined || period === undefined) {
        return hoursOfHalfDay ?? 0;
    }

    if (hoursOfHalfDay < 1 || hoursOfHalfDay > 12) {
        return NaN;
    }

    return (hoursOfHalfDay % 12) + (period === "PM" ? 12 : 0);
};

/**
 * Reads a text with a pattern, without throwing.
 * @param text Text to read.
 * @param pattern Pattern of the text.
 * @param isUTC Reads the text in UTC instead of the time zone of the machine.
 * @returns The date, or undefined when the text does not match or the date does not exist.
 */
const tryParse = (text: string, pattern: string, isUTC: boolean): Date | undefined => {
    const { expression, tokens } = getCached(parsers, pattern, () => createParser(pattern));
    const match = expression.exec(text);

    if (!match) {
        return undefined;
    }

    const values = new Map(tokens.map((token, index) => [token, match[index + 1] ?? ""]));
    const today = readParts(new Date(), isUTC);
    const givenYear = readYear(values);
    const givenMonth = readNumber(values, "MM", "M");
    const hasYear = givenYear !== undefined;
    const hasMonth = givenMonth !== undefined;

    const year = givenYear ?? today.year;
    const month = givenMonth ?? (hasYear ? 1 : today.month);
    const day = readNumber(values, "DD", "D") ?? (hasYear || hasMonth ? 1 : today.date);
    const hours = readHours(values);
    const minutes = readNumber(values, "mm", "m") ?? 0;
    const seconds = readNumber(values, "ss", "s") ?? 0;
    const milliseconds = readNumber(values, "SSS") ?? 0;

    if (!(hours <= 23 && minutes <= 59 && seconds <= 59)) {
        return undefined;
    }

    const date = new Date(0);

    if (isUTC) {
        date.setUTCFullYear(year, month - 1, day);
        date.setUTCHours(hours, minutes, seconds, milliseconds);
    } else {
        date.setFullYear(year, month - 1, day);
        date.setHours(hours, minutes, seconds, milliseconds);
    }

    const parts = readParts(date, isUTC);
    const exists = parts.year === year && parts.month === month && parts.date === day;

    return exists ? date : undefined;
};

/**
 * Reads a date from a text with a pattern, using the tokens of `format`. The whole text must match.
 * Parts smaller than the ones in the pattern start at their lowest value, and larger ones come from
 * today: `HH:mm` is a time of today, and `YYYY-MM` is the first day of a month.
 * @param text Text to read.
 * @param pattern Pattern of the text: a member of `EDateFormat`, or any text with tokens.
 * @param options How to read the text.
 * @param options.isUTC Reads the text in UTC instead of the time zone of the machine.
 * @returns The date.
 * @throws {RangeError} When the text does not match the pattern or the date does not exist.
 */
export const parse = (text: string, pattern: TDateFormat = EDateFormat.date, { isUTC = false }: TFormatOptions = {}): Date => {
    const date = tryParse(text, pattern, isUTC);

    if (!date) {
        throw new RangeError(`Invalid date: "${text}" does not match "${pattern}"`);
    }

    return date;
};

/**
 * Tells whether `parse` can read a text. It never throws, so it suits the validation of forms.
 * @param text Text to check.
 * @param pattern Pattern of the text: a member of `EDateFormat`, or any text with tokens.
 * @returns True when the text matches the pattern and the date exists.
 */
export const canParse = (text: string, pattern: TDateFormat = EDateFormat.date): boolean =>
    tryParse(text, pattern, false) !== undefined;
