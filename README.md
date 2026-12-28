# @bool-ts/date-time

Small date and time utilities without dependencies, for Bun, Node.js (ESM) and browsers.

```bash
bun add @bool-ts/date-time
```

## Usage

```ts
import { add, EDateFormat, format, fromNow, isExpired, startOf, timeAgo } from "@bool-ts/date-time";

const expiredAt = fromNow(30, "day");

isExpired(expiredAt);
add("2026-01-31T00:00:00", 1, "month");
startOf(new Date(), "month");
format(new Date(), EDateFormat.dayFirstDateTime);
format(new Date(), "HH:mm DD/MM/YYYY");
format(new Date(), `${EDateFormat.time} [on] ${EDateFormat.dayFirstDate}`);
timeAgo(fromNow(-5, "minutes"), { locale: "vi" });
```

| Function | Purpose |
| --- | --- |
| `add`, `subtract`, `fromNow` | Move a date by an amount of time. The default unit is `day`. |
| `startOf`, `endOf` | First and last millisecond of a unit. |
| `isPast`, `isFuture`, `isExpired` | Compare with the current time, or with a second argument. |
| `isSame`, `isBetween` | Compare by unit (`day` by default), or with a range which includes both ends. |
| `min`, `max`, `clamp` | Earliest date, latest date, or a date kept inside a range. |
| `diff` | Whole units from the first date to the second. |
| `eachDay`, `lastDays` | List the start of each day, such as for a chart. |
| `toMs` | Milliseconds of an amount of time, such as `toMs(5, "minutes")`. |
| `isValid`, `toDate` | Check an input, or turn it into a new `Date`. |
| `format` | Write a date with a pattern. Pass `{ isUTC: true }` for UTC. |
| `parse`, `canParse` | Read a text with a pattern, or check it without throwing. |
| `toDateInput`, `toDateTimeInput` | Values for `date` and `datetime-local` inputs. |
| `formatLocale` | Write a date in a language, with the options of `Intl.DateTimeFormat`. |
| `timeAgo` | Relative time, such as `5 minutes ago`. |
| `formatDuration` | Duration from milliseconds, such as `1 hr 5 min`. |
| `splitTime` | Parts of a date, as numbers or padded texts. |

- Dates can be a `Date`, a text or a timestamp. Inputs are never changed.
- An invalid date throws a `RangeError`, except in `isValid` and `canParse`.
- Units are `year`, `month`, `day`, `hours`, `minutes`, `seconds` and `milliseconds`, as texts or from `ETimeUnit`.
- `EDateFormat` has the common patterns: `date`, `dateTime`, `dateTimeInput`, `month`, `time`, `timeWithSeconds`, `dayFirstDate` and `dayFirstDateTime`.
- `format` tokens: `YYYY YY MM M DD D HH H hh h mm m ss s SSS A`. Put other text in brackets: `[Day] D`.
- `parse` is strict: the whole text must match and the date must exist, so `31/02/2026` throws.
- Dates use the time zone of the machine. `formatLocale` also takes a `timeZone`.
- As in JavaScript, a text with only a date, such as `2026-01-31`, is read as midnight in UTC.

## Migrate from 1.x

- `add` returns a new date. It changed the given `Date` before, so use the returned value.
- Adding months or years stops at the last day of a shorter month: January 31 plus one month is February 28 or 29.
- Hours, minutes and smaller units add an exact duration across daylight saving changes, and accept fractions.
- `splitTime` writes milliseconds with 3 digits: `"005"` instead of `"05"`.
- Invalid dates, amounts and units now throw.
- `ETimeUnit.miliseconds` still works. Prefer `ETimeUnit.milliseconds`.
- Only the package root can be imported, not files inside `dist`.

## Development

```bash
bun install
bun run test
bun run build
```
