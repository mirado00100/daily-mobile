#!/bin/sh
# Run by Claude Code after each file edit (.claude/settings.json).
# Formats the file, then lints it and runs the tests that use it. Exit code 2 reports the problems to Claude.
cd "$(dirname "$0")/.." || exit 0
file=$(jq -r '.tool_input.file_path // empty')
case "$file" in "$PWD"/*) [ -f "$file" ] || exit 0 ;; *) exit 0 ;; esac

format=$(./node_modules/.bin/prettier --write --ignore-unknown "$file" 2>&1) || { echo "$format" >&2; exit 2; }
case "$file" in "$PWD"/src/*.ts | "$PWD"/src/*.tsx) ;; *) exit 0 ;; esac

lint_output=$(mktemp)
trap 'rm -f "$lint_output"' EXIT
./node_modules/.bin/eslint --max-warnings 0 "$file" >"$lint_output" 2>&1 &
lint=$!
tests=$(./node_modules/.bin/jest --findRelatedTests --passWithNoTests --silent "$file" 2>&1)
tests_failed=$?
wait $lint
lint_failed=$?

[ $lint_failed -eq 0 ] || cat "$lint_output" >&2
[ $tests_failed -eq 0 ] || echo "$tests" | tail -60 >&2
[ $lint_failed -eq 0 ] && [ $tests_failed -eq 0 ] || exit 2
