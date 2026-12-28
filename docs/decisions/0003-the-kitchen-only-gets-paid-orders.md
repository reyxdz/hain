# 0003. The kitchen only gets paid orders

- **Status:** Accepted
- **Date:** 2026-12-28

## Why we had to decide

Anyone can photograph a table's QR code and order from home. If the kitchen cooked those orders, a prank would cost real food.

## Decision

An order reaches the kitchen only after it's paid: online by the guest, or in cash at the cashier. One database function makes every status change, so no screen or bug can go around it. Unpaid orders are cancelled after 15 minutes.

## What else we considered

- **Checking the guest's location or Wi-Fi.** Both are easy to fake, and both fail for honest guests.
- **Staff approve each order.** That brings back the waiting that Hain is meant to remove.
- **Eat first, pay later.** What many restaurants do today, but it leaves the door open to pranks and to guests who leave.

## What it costs

Cash guests still walk to the cashier. A guest who wants more food places and pays for a second order.
