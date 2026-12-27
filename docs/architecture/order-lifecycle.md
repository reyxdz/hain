# Order lifecycle

**The one rule: an order reaches the kitchen only after it is paid.**

```mermaid
stateDiagram-v2
  [*] --> awaiting_payment: guest places order
  awaiting_payment --> in_kitchen: payment confirmed
  awaiting_payment --> cancelled: expired or cancelled
  in_kitchen --> ready: kitchen taps Ready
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
- **Two cashiers tap "Mark as paid".** The second tap changes nothing.
- **Unpaid orders** are cancelled after 15 minutes.
- **Payment arrives after the order was cancelled.** The money is real, so never ignore it. The order stays cancelled and appears to the cashier as "Paid late", to be re-ordered or refunded.
- **Item runs out after payment.** Staff cancel the order, which is marked "refund needed" until the owner confirms the refund.
- **Extra food.** This is a new order with its own payment.
- **Senior citizen or PWD discount.** The order waits for the cashier, who applies the discount before marking it as paid.

Every status change is saved with the time and who made it.
