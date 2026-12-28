import type { TDateFormat, TFormatOptions } from "./types.cjs";
/**
 * Reads a date from a text with a pattern, using the tokens of `format`. The whole text must match.
 * Parts smaller than the ones in the pattern start at their lowest value, and larger ones come from
 * today: `HH:mm` is a time of today, and `YYYY-MM` is the first day of a month.
 * An offset in the text, from the token `Z`, comes before the time zone options.
 * @param text Text to read.
 * @param pattern Pattern of the text: a member of `EDateFormat`, or any text with tokens.
 * @param options How to read the text.
 * @param options.isUTC Reads the text in UTC instead of the time zone of the machine.
 * @param options.timeZone Reads the text in this time zone. It comes before `isUTC`.
 * @returns The date.
 * @throws {RangeError} When the text does not match the pattern or the date does not exist, or the time zone is unknown.
 */
export declare const parse: (text: string, pattern?: TDateFormat, { isUTC, timeZone }?: TFormatOptions) => Date;
/**
 * Tells whether `parse` can read a text. It never throws, so it suits the validation of forms.
 * @param text Text to check.
 * @param pattern Pattern of the text: a member of `EDateFormat`, or any text with tokens.
 * @returns True when the text matches the pattern and the date exists.
 */
export declare const canParse: (text: string, pattern?: TDateFormat) => boolean;
