import { describe, expect, test } from "bun:test";
import { add, formatLocale, timeAgo } from "../index.js";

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

    test("writes Vietnamese", () => {
        expect(timeAgo(add(now, -5, "minutes"), { locale: "vi", now })).toBe("5 phút trước");
    });
});
