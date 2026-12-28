# API

Every address starts with `/api/v1`. Requests and answers are JSON. An error is `{ "message": "…" }`, written so it can be shown to a person.

Staff screens read and change orders, menus and tables directly in Supabase, where the database's own rules apply. See [Multi-tenancy](../explanation/multi-tenancy.md).

## Orders

For guests. No login: the long random code is the permission.

| Request                       | Does                                      | Answers                                                            |
| ----------------------------- | ----------------------------------------- | ------------------------------------------------------------------ |
| `POST /orders`                | Places an order                           | 201 `{ nextPath }`, 400 bad request, 409 can't be ordered, and why |
| `GET /orders/<order code>`    | Tells a waiting phone if anything changed | 200 `{ version }`, 404                                             |
| `DELETE /orders/<order code>` | Takes back an order that isn't paid yet   | 200, 409 already paid                                              |

`POST /orders` takes `{ tableCode, checkoutKey, paymentMethod, wantsDiscount, items }`. The exact rules are `orderRequestSchema` in `packages/core/src/schemas.ts`. It never takes prices. Sending the same `checkoutKey` twice gives the same order.

## Staff logins

For the owner, with `Authorization: Bearer <access token>`. They work only on the owner's own restaurant, and never on an owner's login.

| Request                   | Takes                       |
| ------------------------- | --------------------------- |
| `POST /staff`             | `{ email, password, role }` |
| `PATCH /staff/<user id>`  | `{ password }`              |
| `DELETE /staff/<user id>` |                             |

They answer 204, 400 for a bad request, 403 for anyone who isn't an owner, or 409 when it can't be done.
