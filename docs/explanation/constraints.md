# Operating constraints

What is true about the people and places Hain is for. Some choices in this code look strange until you know these. Read this before changing how something is built.

## 1. A restaurant is busy and loud

- Staff learn a screen by using it, between two other tasks. **One main action per screen**, and a label that says exactly what it does.
- A wrong tap costs food or money. Actions that can't be undone ask first, and a second tap on the same spot is ignored for a moment.
- The kitchen looks from a distance, with wet hands. Big numbers, a dark screen, and a sound for each new order.

## 2. Guests use their own phone, and their own data

- Nobody installs an app to eat lunch. Everything works in the browser, without an account. Installing is optional ([ADR 0004](../decisions/0004-a-web-app-with-optional-install.md)).
- **Photos cost the most data**, so they are made smaller on the owner's phone before uploading.
- Scripts and styles have a limit that CI checks (`apps/web/bundle-budget.json`).
- Animations move only `transform` and `opacity`, so cheap phones stay smooth.

## 3. The internet drops

- Staff screens say so clearly, and load everything again when it's back.
- A checkout sent twice is one order, because phones retry.

## 4. Anyone can photograph a QR code

- An order costs the kitchen nothing until it's paid ([ADR 0003](../decisions/0003-the-kitchen-only-gets-paid-orders.md)).
- A table can have only a few unpaid orders at a time. An owner can replace a table's code.

## 5. Printed QR codes last for years

The code holds a web address. Changing the domain, or the shape of `/r/<slug>/t/<code>`, breaks every code already on a table.

## 6. Margins are small

A payment fee with a ₱15 minimum is 10% of a ₱150 order. Fees decide which payment provider we use, and cash must always work.

## 7. Philippine rules apply

Senior citizen and PWD discounts are the law, and VAT changes how they are calculated. We don't issue official invoices. The details, and what an accountant still has to confirm, are in the [scope](../product/mvp-scope.md#rules-specific-to-the-philippines).
