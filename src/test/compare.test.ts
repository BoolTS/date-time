import { expect, test } from "bun:test";
import { fromNow, isExpired, isFuture, isPast, isValid, toDate } from "../index.js";

test("compares with a given time", () => {
    expect([isPast(1, 2), isPast(2, 2), isPast(3, 2)]).toEqual([true, false, false]);
    expect([isFuture(1, 2), isFuture(2, 2), isFuture(3, 2)]).toEqual([false, false, true]);
    expect([isExpired(1, 2), isExpired(2, 2), isExpired(3, 2)]).toEqual([true, true, false]);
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
