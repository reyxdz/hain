# 0004. A web app that can be installed

- **Status:** Accepted
- **Date:** 2026-12-28

## Why we had to decide

Guests are seated, hungry, and on their own phone. Staff use whatever device the restaurant has.

## Decision

Everything runs in the browser. Each restaurant is also an installable web app with its own name, colors and icon, for guests who want to come back. Nobody has to install anything.

## What else we considered

- **A native app for guests.** Nobody waits for a download to order lunch.
- **A native app for staff.** Possible later, for example for receipt printers. The API is ready for it.

## What it costs

Browsers limit sound and notifications. Staff have to tap once before the kitchen can play its sound.
