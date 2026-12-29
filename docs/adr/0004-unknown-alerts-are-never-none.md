# 4. Unknown alerts are never shown as "no alert"

Date: 2026-12-28. Status: superseded by [ADR 5](0005-no-official-alerts.md).

## Context

People may decide to travel because of what the app says about alerts. The API separates "no alert", "place not covered" and "source unavailable". The app also keeps its last answer, which can be old.

## Decision

- Say "no alert" only when the official source was checked less than an hour ago.
- Otherwise say that the alerts can't be checked. A place that is not covered has its own message.
- Keep showing a saved alert until it ends, even without a connection. An alert without an end lasts a day after it starts, as in the API.
- Refuse a whole answer when one of its alerts can't be read.
- Show the issuer's own words, and say which language they are in. Never translate or shorten them.
- Show the most severe alert first, whatever its language.

## Consequences

- After an hour offline, the app says that it can't check, even if nothing changed.
- A phone whose clock is wrong by more than an hour never says "no alert".
- The app sends no notification: alerts are seen only by opening it.
