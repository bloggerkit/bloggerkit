---
"blogger-hbs": patch
---

Date helpers that render the same on any machine and in any runtime. Each takes a date, an ISO 8601 string or a timestamp in milliseconds:

- `date` reads an ISO 8601 string (`2025-03-01` is midnight UTC, a time needs `Z` or an offset) or a timestamp, and fails the build on anything else, an impossible day such as `2025-02-30` included: `(date '2025-03-01')`
- `now` is the time of the render, the same for every use in it
- `formatDate` formats with `Intl.DateTimeFormat`, its hash as the options, with `locale` (`en-US` by default) and `timeZone` (`UTC` by default): `{{formatDate (now) year='numeric' month='long'}}`
- `isoDate` gives `2025-03-01T00:00:00.000Z`
- `year`, `month` (1 to 12) and `day` give numbers, in UTC unless `timeZone` is given: `{{year (now)}}`
- `timestamp` gives milliseconds, for comparing and sorting
