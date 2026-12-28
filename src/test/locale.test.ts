import { describe, expect, test } from "bun:test";
import { add, formatDuration, formatLocale, timeAgo } from "../index.js";

const now = new Date(2026, 5, 15, 12);

describe("formatLocale", () => {
    test("shows the date and time in a time zone", () => {
        const text = formatLocale("2026-01-01T17:05:00Z", { locale: "vi-VN", timeZone: "Asia/Ho_Chi_Minh" });

        expect(text).toContain("00:05");
        expect(text).toContain("2026");
        expect(text).toMatch(/02[/-]01/);
    });

    test("shows only the given fields", () => {
        expect(formatLocale("2026-01-01T00:00:00Z", { locale: "en-US", timeZone: "UTC", month: "short", day: "numeric" })).toBe(
            "Jan 1"
        );
    });

    test("does not mix up cached formatters", () => {
        const time = "2026-01-01T00:00:00Z";

        expect(formatLocale(time, { locale: "en-US", timeZone: "UTC", dateStyle: "long" })).toBe("January 1, 2026");
        expect(formatLocale(time, { locale: "en-US", timeZone: "America/New_York", dateStyle: "long" })).toBe(
            "December 31, 2025"
        );
    });

    test("still works after the cache is full", () => {
        for (let year = 0; year < 250; year++) {
            formatLocale(0, { locale: `en-US-x-a${year}`, dateStyle: "short" });
        }

        expect(formatLocale(0, { locale: "en-US", timeZone: "UTC", dateStyle: "long" })).toBe("January 1, 1970");
    });
});

describe("timeAgo", () => {
    test("uses the largest whole unit", () => {
        const options = { locale: "en", now };

        expect(timeAgo(now, options)).toBe("now");
        expect(timeAgo(add(now, -30, "seconds"), options)).toBe("30 seconds ago");
        expect(timeAgo(add(now, -5, "minutes"), options)).toBe("5 minutes ago");
        expect(timeAgo(add(now, -119, "minutes"), options)).toBe("1 hour ago");
        expect(timeAgo(add(now, -3, "day"), options)).toBe("3 days ago");
        expect(timeAgo(add(now, -1, "month"), options)).toBe("1 month ago");
        expect(timeAgo(add(now, -1, "year"), options)).toBe("1 year ago");
        expect(timeAgo(add(now, 2, "day"), options)).toBe("in 2 days");
    });

    test("writes in the given unit", () => {
        const options = { locale: "en", now };

        expect(timeAgo(add(now, -45, "day"), { ...options, unit: "day" })).toBe("45 days ago");
        expect(timeAgo(add(now, -2, "day"), { ...options, unit: "hours" })).toBe("48 hours ago");
        expect(timeAgo(add(now, 1, "year"), { ...options, unit: "month" })).toBe("in 12 months");
        expect(timeAgo(add(now, -20, "hours"), { ...options, unit: "day" })).toBe("0 days ago");
        expect(() => timeAgo(now, { ...options, unit: "milliseconds" as "seconds" })).toThrow(RangeError);
    });

    test("writes Vietnamese", () => {
        expect(timeAgo(add(now, -5, "minutes"), { locale: "vi", now })).toBe("5 phút trước");
    });
});

describe("formatDuration", () => {
    test("shows the largest units", () => {
        const options = { locale: "en" };

        expect(formatDuration(3_900_000, options)).toBe("1 hr 5 min");
        expect(formatDuration(3_600_000, options)).toBe("1 hr");
        expect(formatDuration(86_700_000, options)).toBe("1 day");
        expect(formatDuration(86_700_000, { locale: "en", maxUnits: 3 })).toBe("1 day 5 min");
        expect(formatDuration(1500, options)).toBe("1 sec 500 ms");
        expect(formatDuration(0, options)).toBe("0 sec");
        expect(formatDuration(-60_000, options)).toBe("-1 min");
        expect(formatDuration(120_000, { locale: "en", unitDisplay: "long" })).toBe("2 minutes");
    });

    test("writes in the given units", () => {
        const options = { locale: "en" };

        expect(formatDuration(90_060_000, { ...options, units: ["hours", "minutes"] })).toBe("25 hr 1 min");
        expect(formatDuration(90_060_000, { ...options, units: ["minutes"] })).toBe("1,501 min");
        expect(formatDuration(5000, { ...options, units: ["minutes", "hours"] })).toBe("0 min");
        expect(() => formatDuration(1, { units: [] })).toThrow(RangeError);
        expect(() => formatDuration(1, { units: ["hour" as "hours"] })).toThrow(RangeError);
    });

    test("writes Vietnamese", () => {
        expect(formatDuration(3_900_000, { locale: "vi" })).toBe("1 giờ 5 phút");
    });

    test("rejects invalid input", () => {
        expect(() => formatDuration(NaN)).toThrow(RangeError);
        expect(() => formatDuration(1, { maxUnits: 0 })).toThrow(RangeError);
    });
});
