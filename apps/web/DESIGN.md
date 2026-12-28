# Hain design rules

Read this before changing a screen.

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
