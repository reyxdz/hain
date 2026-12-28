# Version 1 scope

## Goal

A guest sits down, scans, orders and pays without lining up or needing help.
Version 1 succeeds when one real restaurant uses it for a full week of service and wants to keep it.

## Who it is for

Any food business in the Philippines where guests order at a table or counter: cafés, fast food, food courts and casual restaurants.

## In version 1

**Guest (phone, no account, no install needed)**

- Scan a table QR code and see the menu, with photos and sold-out items marked
- Choose sizes and add-ons, and write a note
- Change anything in the order until it is paid
- Pay online, or choose "Pay with cash" and pay at the cashier
- See the order number and live status
- Add the restaurant to the home screen after ordering (optional)

**Cashier**

- See orders waiting for cash, and mark them as paid
- Apply a senior citizen or PWD discount after checking the ID
- Cancel an unpaid order

**Kitchen**

- See paid orders, oldest first, with a sound for each new one
- Mark an order as ready, then as served or picked up
- Mark an item as sold out

**Owner**

- Edit the menu, prices and photos
- Create tables and download their QR codes
- Finish a short setup before the restaurant opens. The logo is required
- Pick one of three themes made from the logo's colors, or any two colors, with a live preview of the guest and staff screens
- Add a cover photo to the top of the menu (optional)
- Set staff logins
- Choose how food is handed over: **bring to table** or **call the order number**

## Not in version 1

Printing, loyalty points, inventory, delivery, POS integrations, multiple branches, split bills, tips, sales reports, a native app, automatic subscription billing, and a language other than English.

Our own admin panel is also out. The first few restaurants are set up with a script.

## Rules specific to the Philippines

These come from web research, not professional advice. **Confirm them with an accountant before a real restaurant goes live.**

**Senior citizen and PWD discounts.** Eligible guests get 20% off and a VAT exemption on their own share, and a valid ID is needed. VAT is removed first, then the 20% is taken off. Example: ₱1,120 becomes ₱1,000 without VAT, then ₱800.

- In version 1, these guests choose "Senior or PWD discount" at checkout. This sends them to the cashier, who checks the ID, selects that person's items and takes payment.
- The full-price online checkout must always show this option, so nobody pays full price by mistake.

**Official invoices.** Version 1 does not issue BIR invoices. The restaurant issues them the way it does today, from its registered POS or invoice booklet. Our order screen must say it is not an official invoice.

## Open questions

| Question                                                                | Why it matters                                   | Needed by                                   |
| ----------------------------------------------------------------------- | ------------------------------------------------ | ------------------------------------------- |
| Does the BIR treat our cashier screen as a POS that needs registration? | Could change what the cashier screen may do      | Before the first live restaurant            |
| How is the discount computed for takeout and shared meals?              | Published guidance differs from dine-in          | Before the first live restaurant            |
| PayMongo or Xendit?                                                     | See the payments section of the architecture doc | Before real payments                        |
| Can we use the name Hain? Trademark and domain are not checked          | Renaming after launch is expensive               | Before buying a domain or printing anything |

## Market check (December 2026)

This is not a new idea locally. Details below come from search results and need checking on each company's site.

- **PayMongo Order & Pay:** scan, order and pay at the table, with the restaurant's branding. It appeared to be early access.
- **Kaidou:** reported to have a free plan with QR ordering, POS and kitchen display, and to accept GCash and Maya.
- **Nom404:** scan at the table, then pay by GCash, Maya or cash.
- **Qashier:** QR ordering tied to its own POS. In the Philippines, payment is at the counter.

Our advantage has to be how easy and polished it is, plus hands-on local setup. Price alone will not win against a free plan.
