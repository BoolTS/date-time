import { afterEach, describe, expect, test } from "bun:test";
import {
    add,
    canParse,
    diff,
    EDateFormat,
    eachDay,
    endOf,
    format,
    getOffset,
    isSame,
    isTimeZone,
    lastDays,
    parse,
    splitTime,
    startOf,
    toDateInput,
    toDateTimeInput
} from "../index.js";

const originalTimeZone = process.env["TZ"];
const vietnam = { timeZone: "Asia/Ho_Chi_Minh" };
const newYork = { timeZone: "America/New_York" };

afterEach(() => {
    process.env["TZ"] = originalTimeZone ?? "UTC";
});

describe("time zones", () => {
    test("uses the day of the time zone", () => {
        const time = "2026-01-31T17:30:00Z";

        expect(startOf(time, "day", vietnam).toISOString()).toBe("2026-01-31T17:00:00.000Z");
        expect(endOf(time, "month", vietnam).toISOString()).toBe("2026-02-28T16:59:59.999Z");
        expect(isSame(time, "2026-01-31T16:00:00Z", "day", vietnam)).toBe(false);
        expect(isSame(time, "2026-01-31T16:00:00Z", "day", { timeZone: "UTC" })).toBe(true);
        expect(format(time, "HH:mm DD/MM/YYYY Z", vietnam)).toBe("00:30 01/02/2026 +07:00");
        expect(toDateInput(time, vietnam)).toBe("2026-02-01");
        expect(toDateTimeInput(time, vietnam)).toBe("2026-02-01T00:30");
        expect(splitTime({ dateData: time, isString: true, ...vietnam }).date).toBe("01");
    });

    test("lists and counts the days of the time zone", () => {
        const days = lastDays(2, { now: "2026-01-31T17:30:00Z", ...vietnam });

        expect(days.map((day) => day.toISOString())).toEqual(["2026-01-30T17:00:00.000Z", "2026-01-31T17:00:00.000Z"]);
        expect(eachDay("2026-03-07T12:00:00Z", "2026-03-09T12:00:00Z", newYork).map((day) => day.toISOString())).toEqual([
            "2026-03-07T05:00:00.000Z",
            "2026-03-08T05:00:00.000Z",
            "2026-03-09T04:00:00.000Z"
        ]);
        expect(diff("2026-03-07T17:00:00Z", "2026-03-08T16:00:00Z", "day", newYork)).toBe(1);
        expect(diff("2026-03-07T17:00:00Z", "2026-03-08T16:00:00Z", "day", { timeZone: "UTC" })).toBe(0);
    });

    test("handles skipped and repeated times", () => {
        const pattern = "YYYY-MM-DD HH:mm";

        expect(parse("2026-03-08 02:30", pattern, newYork).toISOString()).toBe("2026-03-08T07:30:00.000Z");
        expect(parse("2026-11-01 01:30", pattern, newYork).toISOString()).toBe("2026-11-01T05:30:00.000Z");
        expect(startOf("2026-11-01T06:30:00Z", "hours", newYork).toISOString()).toBe("2026-11-01T06:00:00.000Z");
    });

    test("gives the same results as the machine in that time zone", () => {
        const units = ["year", "month", "day", "hours"] as const;

        for (const timeZone of [
            "America/New_York",
            "America/Santiago",
            "America/Havana",
            "Australia/Lord_Howe",
            "Asia/Kathmandu",
            "Pacific/Apia"
        ]) {
            process.env["TZ"] = timeZone;

            for (let time = Date.UTC(2011, 0, 1); time < Date.UTC(2013, 0, 1); time += 7 * 3_600_000 + 1_234_567) {
                const other = time + 40 * 86_400_000;

                expect(format(time, EDateFormat.iso, { timeZone })).toBe(format(time, EDateFormat.iso));

                for (const unit of units) {
                    expect(startOf(time, unit, { timeZone })).toEqual(startOf(time, unit));
                    expect(add(time, 1, unit, { timeZone })).toEqual(add(time, 1, unit));
                    expect(diff(time, other, unit, { timeZone })).toBe(diff(time, other, unit));
                }
            }
        }
    }, 60_000);

    test("gets offsets", () => {
        expect(getOffset("Asia/Ho_Chi_Minh")).toBe(420);
        expect(getOffset("America/New_York", "2026-01-01")).toBe(-300);
        expect(getOffset("America/New_York", "2026-07-01")).toBe(-240);
        expect(getOffset("UTC")).toBe(0);
        expect(getOffset(undefined, 0)).toBe(0 - new Date(0).getTimezoneOffset());
    });

    test("reads offsets in texts", () => {
        const expected = "2026-01-31T01:00:00.000Z";

        for (const text of ["2026-01-31T08:00:00+07:00", "2026-01-31T08:00:00+0700", "2026-01-31T01:00:00Z"]) {
            expect(parse(text, EDateFormat.iso, newYork).toISOString()).toBe(expected);
        }

        expect(parse("2026-01-30T21:30:00-03:30", EDateFormat.iso).toISOString()).toBe(expected);
        expect(canParse("2026-01-31T08:00:00+25:00", EDateFormat.iso)).toBe(false);
    });

    test("reads years before 100 and before year 1", () => {
        expect(startOf("0050-06-15T12:00:00Z", "year", { timeZone: "UTC" }).toISOString()).toBe("0050-01-01T00:00:00.000Z");
        expect(splitTime({ dateData: "-000001-06-15T12:00:00Z", ...vietnam }).year).toBe(-1);
    });

    test("rejects an unknown time zone", () => {
        expect(isTimeZone("Asia/Ho_Chi_Minh")).toBe(true);
        expect(isTimeZone("Asia/Nowhere")).toBe(false);
        expect(() => startOf(0, "day", { timeZone: "Asia/Nowhere" })).toThrow(RangeError);
    });
});
