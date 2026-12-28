# 0005. A restaurant's theme comes from its logo

- **Status:** Accepted
- **Date:** 2026-12-28

## Why we had to decide

Owners aren't designers. A free choice of colors gives unreadable buttons, and one fixed look makes every restaurant feel like Hain instead of itself.

## Decision

The logo is required before a restaurant opens. Its own colors give three ready themes of a main and a second color, and the owner sees them on copies of the real screens. Guest **and** staff screens use the theme.

`packages/core/src/theme.ts` works out every other color from those two, and keeps text readable. A test checks this over a wide range of colors.

## What else we considered

- **Hain's own look on guest or staff screens.** Reviewed and turned down on 2026-12-28. Guests should see the restaurant they're sitting in.
- **Colors from the cover photo too.** Food photos are mostly brown, and the result changes with every photo.
- **A color library.** The part we need is small enough to own.

## What it costs

An owner without a logo can't open. Some logos give plain themes: a black logo suggests black and grays.
