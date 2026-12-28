import { afterEach, describe, expect, test } from "bun:test";
import { canParse, EDateFormat, format, parse, startOf } from "../index.js";

const originalTimeZone = process.env["TZ"];

afterEach(() => {
    process.env["TZ"] = originalTimeZone ?? "UTC";
});

describe("parse", () => {
    test("reads back every member of EDateFormat", () => {
        const date = new Date(2026, 10, 25, 13, 45, 30);

        for (const pattern of Object.values(EDateFormat)) {
            const text = format(date, pattern);

            expect(format(parse(text, pattern), pattern)).toBe(text);
        }
    });

    test("reads the local time zone, or UTC", () => {
        expect(parse("31/01/2026", "DD/MM/YYYY")).toEqual(new Date(2026, 0, 31));
        expect(parse("2026-01-31", EDateFormat.date, { isUTC: true }).toISOString()).toBe("2026-01-31T00:00:00.000Z");
    });

    test("fills in the missing parts", () => {
        expect(parse("2026-05", "YYYY-MM")).toEqual(new Date(2026, 4, 1));
        expect(startOf(parse("08:30", "HH:mm"))).toEqual(startOf(new Date()));
    });

    test("reads 12-hour times, short years, milliseconds and adjacent tokens", () => {
        expect(parse("1/2/26 12:05 am", "D/M/YY h:mm A")).toEqual(new Date(2026, 1, 1, 0, 5));
        expect(parse("1/2/99 12:05 PM", "D/M/YY h:mm A")).toEqual(new Date(1999, 1, 1, 12, 5));
        expect(parse("20260131235958007", "YYYYMMDDHHmmssSSS")).toEqual(new Date(2026, 0, 31, 23, 59, 58, 7));
    });

    test("matches other text as it is", () => {
        expect(parse("Day 5 (2026.01)", "[Day] D (YYYY.MM)")).toEqual(new Date(2026, 0, 5));
        expect(canParse("Day 5 (2026x01)", "[Day] D (YYYY.MM)")).toBe(false);
    });

    test("rejects texts which do not match and dates which do not exist", () => {
        expect(() => parse("31/02/2026", "DD/MM/YYYY")).toThrow(RangeError);
        expect(canParse("29/02/2024", "DD/MM/YYYY")).toBe(true);

        for (const text of ["29/02/2026", "00/01/2026", "01/13/2026", "1/1/2026", "01/01/2026 ", ""]) {
            expect(canParse(text, "DD/MM/YYYY")).toBe(false);
        }

        expect(canParse("24:00", "HH:mm")).toBe(false);
        expect(canParse("13:00 PM", "hh:mm A")).toBe(false);
    });

    test("reads a day which does not start at midnight", () => {
        process.env["TZ"] = "America/Santiago";

        expect(parse("2024-09-08").toISOString()).toBe("2024-09-08T04:00:00.000Z");
    });
});
