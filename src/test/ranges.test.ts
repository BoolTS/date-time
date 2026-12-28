import { afterEach, describe, expect, test } from "bun:test";
import { add, clamp, diff, diffParts, eachDay, fromMs, isBetween, isSame, lastDays, max, min, toMs } from "../index.js";

const originalTimeZone = process.env["TZ"];

afterEach(() => {
    process.env["TZ"] = originalTimeZone ?? "UTC";
});

describe("diff", () => {
    test("counts whole units in both directions", () => {
        const from = new Date(2026, 0, 31, 12);

        expect(diff(from, new Date(2026, 1, 28, 12), "month")).toBe(1);
        expect(diff(from, new Date(2026, 1, 28, 11), "month")).toBe(0);
        expect(diff(from, new Date(2028, 0, 30), "year")).toBe(1);
        expect(diff(from, new Date(2026, 1, 2, 11))).toBe(1);
        expect(diff(new Date(2026, 1, 2, 12), from)).toBe(-2);
        expect(diff(0, 5_400_000, "hours")).toBe(1);
        expect(diff(5_400_000, 0, "minutes")).toBe(-90);
    });

    test("never returns negative zero", () => {
        for (const unit of ["year", "month", "day", "hours", "seconds"] as const) {
            expect(diff(1, 0, unit)).toBe(0);
        }
    });

    test("counts calendar days across daylight saving changes", () => {
        process.env["TZ"] = "America/New_York";

        expect(diff(new Date(2026, 2, 7, 12), new Date(2026, 2, 8, 12))).toBe(1);
        expect(diff(new Date(2026, 9, 31, 12), new Date(2026, 10, 1, 11, 30))).toBe(0);
    });

    test("rejects an invalid unit", () => {
        expect(() => diff(0, 1, "hour" as "hours")).toThrow(RangeError);
    });
});

describe("units of the result", () => {
    const from = new Date(2026, 0, 31, 12);

    test("keeps the fraction when asked", () => {
        expect(diff(0, 5_400_000, "hours", { isDecimal: true })).toBe(1.5);
        expect(diff(5_400_000, 0, "hours", { isDecimal: true })).toBe(-1.5);
        expect(diff(new Date(2026, 5, 1), new Date(2026, 5, 16), "month", { isDecimal: true })).toBe(0.5);
        expect(diff(from, from, "year", { isDecimal: true })).toBe(0);
        expect(diff(from, add(from, 2, "month"), "month", { isDecimal: true })).toBe(2);
    });

    test("splits into every unit by default", () => {
        const to = new Date(2027, 2, 3, 13, 2, 3);

        expect(diffParts(from, to)).toEqual({ year: 1, month: 1, day: 3, hours: 1, minutes: 2, seconds: 3 });
        expect(diffParts(new Date(2026, 0, 3), new Date(2026, 0, 1))).toEqual({
            year: 0,
            month: 0,
            day: -2,
            hours: 0,
            minutes: 0,
            seconds: 0
        });
    });

    test("splits into the given units, in any order", () => {
        const parts = diffParts(0, 90_061_005, { units: ["minutes", "hours", "milliseconds"] });
        const hours: number = parts.hours;

        expect(hours).toBe(25);
        expect(parts).toEqual({ hours: 25, minutes: 1, milliseconds: 1005 });
        expect(() => diffParts(0, 1, { units: [] })).toThrow(RangeError);
        expect(() => diffParts(0, 1, { units: ["hour" as "hours"] })).toThrow(RangeError);
    });

    test("turns milliseconds into a unit", () => {
        expect(fromMs(5_400_000, "hours")).toBe(1.5);
        expect(fromMs(toMs(3, "day"), "day")).toBe(3);
        expect(() => fromMs(1, "year" as "day")).toThrow(RangeError);
    });
});

describe("comparisons", () => {
    test("compares by unit", () => {
        const morning = new Date(2026, 0, 1, 8);
        const evening = new Date(2026, 0, 1, 20);

        expect(isSame(morning, evening)).toBe(true);
        expect(isSame(morning, evening, "hours")).toBe(false);
        expect(isSame(morning, new Date(2026, 1, 1), "year")).toBe(true);
    });

    test("includes both ends of a range", () => {
        expect([0, 1, 2, 3, 4].map((time) => isBetween(time, 1, 3))).toEqual([false, true, true, true, false]);
    });

    test("finds limits", () => {
        expect(min(3, new Date(1), 2).getTime()).toBe(1);
        expect(max(3, new Date(1), 2).getTime()).toBe(3);
        expect([0, 2, 9].map((time) => clamp(time, 1, 3).getTime())).toEqual([1, 2, 3]);
    });

    test("rejects empty lists, invalid dates and reversed ranges", () => {
        expect(() => min()).toThrow(RangeError);
        expect(() => max(1, "abc")).toThrow(RangeError);
        expect(() => clamp(1, 3, 2)).toThrow("Invalid range");
    });
});

describe("days", () => {
    test("lists both ends across months", () => {
        expect(eachDay(new Date(2026, 0, 31, 23), new Date(2026, 1, 2))).toEqual([
            new Date(2026, 0, 31),
            new Date(2026, 1, 1),
            new Date(2026, 1, 2)
        ]);
        expect(eachDay(new Date(2026, 0, 2), new Date(2026, 0, 1))).toEqual([]);
    });

    test("lists each day once when a day does not start at midnight", () => {
        process.env["TZ"] = "America/Santiago";

        const days = eachDay(new Date(2024, 8, 8, 12), new Date(2024, 8, 10, 12));

        expect(days.map((day) => [day.getDate(), day.getHours()])).toEqual([
            [8, 1],
            [9, 0],
            [10, 0]
        ]);
    });

    test("lists the last days with today", () => {
        const days = lastDays(30, { now: new Date(2026, 0, 30, 15) });

        expect(days).toHaveLength(30);
        expect(days[0]).toEqual(new Date(2026, 0, 1));
        expect(days.at(-1)).toEqual(new Date(2026, 0, 30));
        expect(() => lastDays(0)).toThrow(RangeError);
    });
});

test("toMs turns amounts into milliseconds", () => {
    expect(toMs(5, "minutes")).toBe(300_000);
    expect(toMs(1.5, "hours")).toBe(5_400_000);
    expect(() => toMs(1, "month" as "day")).toThrow(RangeError);
    expect(() => toMs(NaN, "day")).toThrow(RangeError);
});
