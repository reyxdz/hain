# Order lifecycle

**The one rule: an order reaches the kitchen only after it is paid.**

```mermaid
stateDiagram-v2
  [*] --> awaiting_payment: guest places order
  awaiting_payment --> in_kitchen: payment confirmed
  awaiting_payment --> cancelled: expired, cancelled or changed
  in_kitchen --> ready: kitchen taps Ready
  ready --> in_kitchen: undo a mistaken tap
  ready --> done: served or picked up
  in_kitchen --> cancelled: staff cancel, refund needed
  done --> [*]
  cancelled --> [*]
```

## Statuses

| Status             | Guest sees                                            | Who sees it           | What moves it on                                 |
| ------------------ | ----------------------------------------------------- | --------------------- | ------------------------------------------------ |
| `awaiting_payment` | "Pay to send your order" or "Pay at the cashier: 042" | Cashier (cash orders) | Provider webhook, or cashier taps "Mark as paid" |
| `in_kitchen`       | "We're making your order"                             | Kitchen               | Kitchen taps "Ready"                             |
| `ready`            | "On its way to table 7" or "Pick up order 042"        | Kitchen               | Staff tap "Served" or "Picked up"                |
| `done`             | "Enjoy your meal"                                     | Nobody                | Final                                            |
| `cancelled`        | Why, and what to do next                              | Nobody                | Final                                            |

No other change is allowed. The rules live in one place, the `set_order_status` database function, and nothing else can change a status.

## Placing an order

1. The phone sends the table code, item choices and notes. It does not send prices.
2. The server checks that the table and restaurant are active and that nothing is sold out.
3. The server calculates the total and saves a copy of each item's name and price, so later menu edits never change old orders.
4. The guest gets an order number. Numbers restart daily at 4:00 am, Manila time.

## Details that are easy to get wrong

- **Double taps.** Each checkout has its own key. Sending it twice returns the same order.
- **A second tap on the same spot.** When a paid order leaves the cashier's list, the next one slides under the finger. Taps on that spot are ignored for 0.6 seconds, so an unpaid order is never marked as paid by accident.
- **Two cashiers tap "Mark as paid".** The second tap changes nothing.
- **Unpaid orders** are cancelled after 15 minutes, by a job in the database that runs every minute.
- **Payment arrives after the order was cancelled.** The money is real, so never ignore it. The order must stay cancelled and appear to the cashier to be refunded. **Not built yet:** it comes with the real payment provider.
- **Item runs out after payment.** The cashier or owner cancels the order. It stays under "Money to give back" until they confirm the refund.
- **Changing an order.** Until it's paid, "Change my order" cancels it and puts everything back in the cart. Sending it again makes a new order with a new number. If the cashier takes the payment first, the database refuses the change.
- **Changing how to pay.** A guest who chose to pay online can still show their number and pay at the cashier.
- **Very big orders.** Above ₱100,000 the server refuses, and the guest is told to ask the staff.
- **Extra food.** This is a new order with its own payment.
- **Senior citizen or PWD discount.** The order waits for the cashier, who checks the ID, chooses that person's items, and then marks it as paid. The database calculates it: VAT comes off first if the restaurant is VAT-registered, then 20%.

Every status change is saved with the time and who made it.
