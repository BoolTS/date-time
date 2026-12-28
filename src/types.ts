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

export type TSplitTimeOptions<TIsString extends boolean = false> = TTimeZoneOptions & {
    dateData?: TDateInput;
    isUTC?: boolean;
    isString?: TIsString;
};

export type TTimeZoneOptions = {
    timeZone?: string;
};

export type TFormatOptions = TTimeZoneOptions & {
    isUTC?: boolean;
};

export type TFormatLocaleOptions = Intl.DateTimeFormatOptions & {
    locale?: string;
};

export type TNowOptions = TTimeZoneOptions & {
    now?: TDateInput;
};

export type TTimeAgoOptions = TNowOptions & {
    locale?: string;
    unit?: Exclude<TTimeUnit, ETimeUnit.milliseconds | ETimeUnit.miliseconds | "milliseconds" | "miliseconds">;
};

export type TDiffOptions = TTimeZoneOptions & {
    isDecimal?: boolean;
};

export type TDiffPartsOptions<TUnit extends TTimeUnit> = TTimeZoneOptions & {
    units?: ReadonlyArray<TUnit>;
};

export type TDiffParts<TUnit extends TTimeUnit> = Record<`${TUnit}`, number>;

export type TFormatDurationOptions = {
    locale?: string;
    units?: ReadonlyArray<TDurationUnit>;
    maxUnits?: number;
    unitDisplay?: "long" | "short" | "narrow";
};
