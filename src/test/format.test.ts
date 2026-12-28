import { describe, expect, test } from "bun:test";
import { EDateFormat, format, splitTime, toDateInput, toDateTimeInput } from "../index.js";

const date = new Date(2026, 0, 2, 3, 4, 5, 6);

describe("splitTime", () => {
    test("returns padded texts", () => {
        const parts = splitTime({ dateData: date, isUTC: false, isString: true });
        const milliseconds: string = parts.milliseconds;

        expect(milliseconds).toBe("006");
        expect(parts).toEqual({
            source: date,
            year: "2026",
            month: "01",
            date: "02",
            hours: "03",
            minutes: "04",
            seconds: "05",
            milliseconds: "006"
        });
        expect(parts.source).toBe(date);
    });

    test("returns numbers by default", () => {
        const month: number = splitTime({ dateData: "2026-05-01T00:00:00Z", isUTC: true }).month;

        expect(month).toBe(5);
        expect(splitTime().year).toBe(new Date().getFullYear());
    });

    test("rejects an invalid date", () => {
        expect(() => splitTime({ dateData: "abc" })).toThrow(RangeError);
    });
});

describe("format", () => {
    test("writes every token", () => {
        expect(format(date, "YYYY YY MM M DD D HH H hh h mm m ss s SSS A")).toBe(
            "2026 26 01 1 02 2 03 3 03 3 04 4 05 5 006 AM"
        );
    });

    test("writes midnight and noon on a 12-hour clock", () => {
        expect(format(new Date(2026, 0, 1, 0), "h A")).toBe("12 AM");
        expect(format(new Date(2026, 0, 1, 12), "h A")).toBe("12 PM");
    });

    test("keeps text in brackets, and an empty pair writes nothing", () => {
        expect(format(date, "[Day] D[] [HH]")).toBe("Day 2 HH");
    });

    test("uses the default pattern and UTC", () => {
        expect(format(date)).toBe("2026-01-02 03:04:05");
        expect(format("2026-01-31T23:30:00Z", "YYYY-MM-DD HH:mm", { isUTC: true })).toBe("2026-01-31 23:30");
    });

    test("accepts the enum, its texts and a pattern built from it", () => {
        expect(format(date, EDateFormat.dayFirstDateTime)).toBe("03:04 02/01/2026");
        expect(format(date, "DD/MM/YYYY")).toBe("02/01/2026");
        expect(format(date, `${EDateFormat.time} [on] ${EDateFormat.dayFirstDate}`)).toBe("03:04 on 02/01/2026");
    });

    test("writes the values of inputs", () => {
        expect(toDateInput(date)).toBe("2026-01-02");
        expect(toDateTimeInput(date)).toBe("2026-01-02T03:04");
    });
});
