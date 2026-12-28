import { expect, test } from "bun:test";
import { fromNow, isAfter, isBefore, isBetween, isExpired, isFuture, isPast, isValid, toDate } from "../index.js";

test("compares with a given time", () => {
    expect([
        isPast(1, "milliseconds", { now: 2 }),
        isPast(2, "milliseconds", { now: 2 }),
        isPast(3, "milliseconds", { now: 2 })
    ]).toEqual([true, false, false]);
    expect([
        isFuture(1, "milliseconds", { now: 2 }),
        isFuture(2, "milliseconds", { now: 2 }),
        isFuture(3, "milliseconds", { now: 2 })
    ]).toEqual([false, false, true]);
    expect([
        isExpired(1, "milliseconds", { now: 2 }),
        isExpired(2, "milliseconds", { now: 2 }),
        isExpired(3, "milliseconds", { now: 2 })
    ]).toEqual([true, true, false]);
});

test("compares with the current time by default", () => {
    expect(isExpired(fromNow(-1, "minutes"))).toBe(true);
    expect(isExpired(fromNow(1, "minutes"))).toBe(false);
});

test("checks and copies dates", () => {
    const date = new Date(0);

    expect(toDate(date)).toEqual(date);
    expect(toDate(date)).not.toBe(date);
    expect(isValid("2026-01-01")).toBe(true);
    expect(isValid("abc")).toBe(false);
    expect(() => isExpired("abc")).toThrow("Invalid date: abc");
});

test("compares by the given unit", () => {
    const morning = new Date(2026, 0, 15, 8);
    const evening = new Date(2026, 0, 15, 20);

    expect(isBefore(morning, evening)).toBe(true);
    expect(isBefore(morning, evening, "day")).toBe(false);
    expect(isAfter(evening, morning, "hours")).toBe(true);
    expect(isAfter(evening, morning, "month")).toBe(false);
    expect(isPast(morning, "day", { now: evening })).toBe(false);
    expect(isFuture(evening, "year", { now: morning })).toBe(false);
    expect(isExpired(evening, "day", { now: morning })).toBe(true);
    expect(isExpired(evening, "hours", { now: morning })).toBe(false);
    expect(isBetween(evening, new Date(2026, 0, 1), new Date(2026, 0, 15))).toBe(false);
    expect(isBetween(evening, new Date(2026, 0, 1), new Date(2026, 0, 15), "day")).toBe(true);
    expect(() => isPast(morning, "hour" as "hours")).toThrow(RangeError);
});

test("compares by the days of a time zone", () => {
    const first = "2026-01-31T16:00:00Z";
    const second = "2026-01-31T17:30:00Z";

    expect(isBefore(first, second, "day", { timeZone: "Asia/Ho_Chi_Minh" })).toBe(true);
    expect(isBefore(first, second, "day", { timeZone: "UTC" })).toBe(false);
});
