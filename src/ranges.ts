import type { TDateInput, TNowOptions, TTimeZoneOptions } from "./types.js";

import { toDate } from "./dates.js";
import { add, startOf } from "./math.js";
import { ETimeUnit } from "./units.js";

/**
 * Lists the days between two dates, both included.
 * @param from First day.
 * @param to Last day.
 * @param options How to follow the calendar.
 * @param options.timeZone Time zone of the days, the one of the machine by default.
 * @returns The start of each day, or an empty list when `from` is on a later day than `to`.
 * @throws {RangeError} When a date or the time zone is not valid.
 */
export const eachDay = (from: TDateInput, to: TDateInput, options: TTimeZoneOptions = {}): Array<Date> => {
    const firstDay = startOf(from, ETimeUnit.day, options);
    const end = toDate(to);
    const days: Array<Date> = [];

    for (
        let day = firstDay;
        day <= end;
        day = startOf(add(firstDay, days.length, ETimeUnit.day, options), ETimeUnit.day, options)
    ) {
        days.push(day);
    }

    return days;
};

/**
 * Lists the last days, today included, from the oldest to today.
 * @param count Number of days, a whole number from 1.
 * @param options How to count.
 * @param options.now Date which counts as today, the current time by default.
 * @param options.timeZone Time zone of the days, the one of the machine by default.
 * @returns The start of each day.
 * @throws {RangeError} When the count, the date or the time zone is not valid.
 */
export const lastDays = (count: number, { now = Date.now(), timeZone }: TNowOptions = {}): Array<Date> => {
    if (!Number.isInteger(count) || count < 1) {
        throw new RangeError(`Invalid number of days: ${count}`);
    }

    return eachDay(add(now, 1 - count, ETimeUnit.day, { timeZone }), now, { timeZone });
};
