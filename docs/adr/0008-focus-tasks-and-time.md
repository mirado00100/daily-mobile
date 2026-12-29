# 8. Focus time added up by day and task

Date: 2026-12-29. Status: accepted.

## Context

People want to name what they work on, and see how long they focused. The app has no account, and its storage holds small values.

## Decision

- The phone keeps one entry for each day and task: the time, and the sessions completed. It doesn't keep each session.
- A task is its name. There is nothing else to know about it, and adding a removed task finds its time again.
- A running timer also knows how much of its time is not counted yet. Every change to the timer first adds that time, so no time is lost or counted twice.
- The timer, the tasks and the entries are saved as one value, so that they always agree.

## Consequences

- The entries stay small for years, but can't show the hours of a session.
- A task can't be renamed: that would need an identity separate from its name.
- Nothing is sent anywhere. Removing the app removes the tasks and times.
