import type { TDateInput, TLastDaysOptions } from "./types.js";

import { toDate } from "./dates.js";
import { add, startOf } from "./math.js";
import { ETimeUnit } from "./units.js";

/**
 * Lists the days between two dates, both included, in the time zone of the machine.
 * @param from First day.
 * @param to Last day.
 * @returns The start of each day, or an empty list when `from` is on a later day than `to`.
 * @throws {RangeError} When a date is not valid.
 */
export const eachDay = (from: TDateInput, to: TDateInput): Array<Date> => {
    const firstDay = startOf(from, ETimeUnit.day);
    const end = toDate(to);
    const days: Array<Date> = [];

    for (let day = firstDay; day <= end; day = startOf(add(firstDay, days.length, ETimeUnit.day), ETimeUnit.day)) {
        days.push(day);
    }

    return days;
};

/**
 * Lists the last days, today included, from the oldest to today.
 * @param count Number of days, a whole number from 1.
 * @param options How to count.
 * @param options.now Date which counts as today, the current time by default.
 * @returns The start of each day.
 * @throws {RangeError} When the count or the date is not valid.
 */
export const lastDays = (count: number, { now = Date.now() }: TLastDaysOptions = {}): Array<Date> => {
    if (!Number.isInteger(count) || count < 1) {
        throw new RangeError(`Invalid number of days: ${count}`);
    }

    return eachDay(add(now, 1 - count, ETimeUnit.day), now);
};
