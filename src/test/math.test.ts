import { afterEach, describe, expect, test } from "bun:test";
import { add, endOf, ETimeUnit, fromNow, startOf, subtract } from "../index.js";

const originalTimeZone = process.env["TZ"];

afterEach(() => {
    process.env["TZ"] = originalTimeZone ?? "UTC";
});

describe("add", () => {
    test("does not change the input", () => {
        const date = new Date(2026, 0, 1);

        expect(add(date, 1)).toEqual(new Date(2026, 0, 2));
        expect(date).toEqual(new Date(2026, 0, 1));
    });

    test("keeps the last day of a shorter month", () => {
        expect(add(new Date(2026, 0, 31), 1, "month")).toEqual(new Date(2026, 1, 28));
        expect(add(new Date(2026, 2, 31), -1, "month")).toEqual(new Date(2026, 1, 28));
        expect(add(new Date(2024, 1, 29), 1, "year")).toEqual(new Date(2025, 1, 28));
        expect(add(new Date(2024, 1, 29), 4, "year")).toEqual(new Date(2028, 1, 29));
    });

    test("adds exact durations across daylight saving changes", () => {
        process.env["TZ"] = "America/New_York";

        expect(add("2026-11-01T05:30:00Z", 1, "hours").toISOString()).toBe("2026-11-01T06:30:00.000Z");
        expect(add("2026-11-01T06:30:00Z", 1, "minutes").toISOString()).toBe("2026-11-01T06:31:00.000Z");
    });

    test("keeps the time of day when it adds days across daylight saving changes", () => {
        process.env["TZ"] = "America/New_York";

        expect(add("2026-10-31T16:00:00Z", 1, "day").toISOString()).toBe("2026-11-01T17:00:00.000Z");
    });

    test("accepts the enum, its texts and the old spelling", () => {
        expect(add(0, 5, ETimeUnit.seconds).getTime()).toBe(5000);
        expect(add(0, 5, "milliseconds").getTime()).toBe(5);
        expect(add(0, 5, ETimeUnit.miliseconds).getTime()).toBe(5);
    });

    test("rejects invalid input", () => {
        expect(() => add("abc", 1)).toThrow(RangeError);
        expect(() => add(0, NaN)).toThrow("Invalid amount of time");
        expect(() => add(0, 1, "hour" as "hours")).toThrow("Invalid time unit");
    });
});

describe("subtract and fromNow", () => {
    test("goes back", () => {
        expect(subtract(new Date(2026, 0, 1), 1)).toEqual(new Date(2025, 11, 31));
    });

    test("starts from the current time", () => {
        const before = Date.now();
        const time = fromNow(10, "minutes").getTime();

        expect(time).toBeGreaterThanOrEqual(before + 600_000);
        expect(time).toBeLessThanOrEqual(Date.now() + 600_000);
    });
});

describe("startOf and endOf", () => {
    const date = new Date(2024, 1, 15, 13, 45, 30, 123);

    test("finds the limits of each unit", () => {
        expect(startOf(date, "year")).toEqual(new Date(2024, 0, 1));
        expect(endOf(date, "year")).toEqual(new Date(2024, 11, 31, 23, 59, 59, 999));
        expect(startOf(date, "month")).toEqual(new Date(2024, 1, 1));
        expect(endOf(date, "month")).toEqual(new Date(2024, 1, 29, 23, 59, 59, 999));
        expect(startOf(date)).toEqual(new Date(2024, 1, 15));
        expect(endOf(date)).toEqual(new Date(2024, 1, 15, 23, 59, 59, 999));
        expect(startOf(date, "hours")).toEqual(new Date(2024, 1, 15, 13));
        expect(endOf(date, "minutes")).toEqual(new Date(2024, 1, 15, 13, 45, 59, 999));
        expect(startOf(date, "seconds")).toEqual(new Date(2024, 1, 15, 13, 45, 30));
        expect(endOf(date, "milliseconds")).toEqual(date);
    });

    test("stays in the repeated hour of a daylight saving change", () => {
        process.env["TZ"] = "America/New_York";

        expect(startOf("2026-11-01T06:30:00Z", "hours").toISOString()).toBe("2026-11-01T06:00:00.000Z");
        expect(endOf("2026-11-01T06:30:00Z", "day").toISOString()).toBe("2026-11-02T04:59:59.999Z");
    });

    test("handles a day which does not start at midnight", () => {
        process.env["TZ"] = "America/Santiago";

        const day = new Date(2024, 8, 8, 12);

        expect(startOf(day).getHours()).toBe(1);
        expect(endOf(day).toISOString()).toBe("2024-09-09T02:59:59.999Z");
        expect(endOf(new Date(2024, 8, 7, 12)).toISOString()).toBe("2024-09-08T03:59:59.999Z");
    });
});
