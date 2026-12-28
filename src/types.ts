import type { EDateFormat } from "./patterns.js";
import type { ETimeUnit } from "./units.js";

export type TDateInput = Date | string | number;

export type TTimeUnit = ETimeUnit | `${ETimeUnit}`;

export type TDurationUnit = Exclude<TTimeUnit, ETimeUnit.year | ETimeUnit.month | "year" | "month">;

export type TDateFormat = EDateFormat | `${EDateFormat}` | (string & {});

export type TTimeParts<TIsString extends boolean = false> = {
    source: Date;
    year: TIsString extends true ? string : number;
    month: TIsString extends true ? string : number;
    date: TIsString extends true ? string : number;
    hours: TIsString extends true ? string : number;
    minutes: TIsString extends true ? string : number;
    seconds: TIsString extends true ? string : number;
    milliseconds: TIsString extends true ? string : number;
};

export type TSplitTimeOptions<TIsString extends boolean = false> = {
    dateData?: TDateInput;
    isUTC?: boolean;
    isString?: TIsString;
};

export type TFormatOptions = {
    isUTC?: boolean;
};

export type TFormatLocaleOptions = Intl.DateTimeFormatOptions & {
    locale?: string;
};

export type TTimeAgoOptions = {
    locale?: string;
    now?: TDateInput;
};

export type TFormatDurationOptions = {
    locale?: string;
    maxUnits?: number;
    unitDisplay?: "long" | "short" | "narrow";
};

export type TLastDaysOptions = {
    now?: TDateInput;
};
