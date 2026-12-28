# 2. Convert currencies on the phone

Date: 2026-12-28. Status: accepted.

## Context

People change the amount and the currencies often, sometimes without a connection. The API converts from one base to many currencies in one request.

## Decision

Ask once for every currency with the euro as base, and calculate all pairs on the phone. Ask again when the saved rates are more than an hour old, which is how long the API reuses its own.

## Consequences

- Typing and changing currency never wait for the network, and work offline.
- Rates have six significant digits, so a calculated pair can differ slightly from the API's.
- The list of currencies is in the app. The API refuses the whole request if it doesn't know one of them: if a currency disappears from the source, new rates stop arriving until the app is updated.
