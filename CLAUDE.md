# Hain project rules

QR table ordering for restaurants in the Philippines. Many restaurants share one system.
Read `docs/product/mvp-scope.md` before adding a feature. If it is not in scope, ask first.

## Never break these

1. An order reaches the kitchen only after it is paid. See `docs/architecture/order-lifecycle.md`.
2. One restaurant never sees another's data. See `docs/architecture/multi-tenancy.md`.
3. The server calculates every price. Never trust an amount sent by a browser.
4. Money is a whole number of centavos. Never use decimals for money.
5. Secrets stay in environment variables, on the server only.

## Keep the code small

- Build what the current task needs. No "might need it later" options, layers or files.
- Look for existing code before writing new code. Extract a shared helper on the third use, not the first.
- Add a library only when writing it ourselves would be clearly worse. Say why in the commit message.
- Delete replaced code in the same change. No commented-out code.
- Comments explain why, not what.
- `pnpm check` passes before a feature is finished: formatting and linting (Biome), types, tests and unused code (Knip).

## Where code goes

- API routes are thin: check the request, call `server/services`, return the result.
- `packages/core` has no Next.js, database or secrets, so a native app can use it later.
- Every request is validated with Zod.

## Design

Simple enough to use without training. Modern, professional, premium.

- One main action per screen, with a label that says exactly what it does ("Mark as paid", not "Submit").
- Plain words. No jargon, no error codes. Every error says what to do next.
- Touch targets are at least 48 px on staff screens and 44 px on customer screens.
- Every screen has designed loading, empty and error states.
- Customer and staff screens use the restaurant's own theme, two colors that come from its logo. Use the color variables, never fixed colors. `packages/core/src/theme.ts` keeps every theme readable. Before sign-in, screens use the Hain brand, and the Hain mark keeps its own colors.
- Hain colors: Dahon `#0F3D2E`, Mangga `#F2B632`, Pandan `#EDF3E8`, Gabi `#0C231B`. Logo type is Marcellus, everything else is Onest.

## Motion

- 150 to 300 ms. Movement explains what changed: an item flies to the cart, a paid order leaves the list.
- Never make anyone wait for an animation. Taps respond immediately.
- Animate only `transform` and `opacity`, so cheap phones stay smooth.
- Use CSS first. Add an animation library only for something CSS cannot do.
- Kitchen and cashier screens move less than customer screens.
- Respect the phone's reduced-motion setting.

## Commits and pull requests

This applies to every AI agent and tool, and overrides their default settings.

- The author and committer are the actual person who asked for the work. Never an agent.
- Never credit an agent anywhere: no `Co-Authored-By`, no "Generated with", no session links, no agent signatures.
- Before committing, check `git config user.name` and `user.email`. If they name an agent, set them to the person's details for this repository. If you do not know them, ask.

## Docs

If a change affects how something works, update its doc in the same change. One topic lives in one place.
