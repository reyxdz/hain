import assert from "node:assert/strict";
import { test } from "node:test";
import { type MenuItem, OrderError, orderRequestSchema, parsePeso, priceOrder } from "./index.ts";

const latte: MenuItem = {
  id: "latte",
  name: "Spanish latte",
  priceCentavos: 16500,
  isSoldOut: false,
  optionGroups: [
    {
      name: "size",
      minChoices: 1,
      maxChoices: 1,
      options: [
        { id: "regular", name: "Regular", priceCentavos: 0 },
        { id: "large", name: "Large", priceCentavos: 3000 },
      ],
    },
    {
      name: "add-ons",
      minChoices: 0,
      maxChoices: 2,
      options: [{ id: "shot", name: "Extra shot", priceCentavos: 4000 }],
    },
  ],
};
const order = (optionIds: string[], quantity = 1, menuItemId = "latte") => [
  { menuItemId, optionIds, quantity, note: "" },
];

test("adds options to the price and multiplies by quantity", () => {
  const { lines, totalCentavos } = priceOrder([latte], order(["large", "shot"], 2));
  assert.equal(lines[0]?.unitPriceCentavos, 23500);
  assert.equal(totalCentavos, 47000);
});

test("refuses orders the menu does not allow", () => {
  const soldOut = { ...latte, isSoldOut: true };
  const refused: [MenuItem[], ReturnType<typeof order>][] = [
    [[soldOut], order(["regular"])],
    [[latte], order(["regular"], 1, "not-on-menu")],
    [[latte], order([])],
    [[latte], order(["regular", "large"])],
    [[latte], order(["regular", "from-another-item"])],
    [[latte], order(["regular", "regular"])],
    [[{ ...latte, priceCentavos: 500_000 }], order(["regular"], 50)],
  ];
  for (const [menu, items] of refused) assert.throws(() => priceOrder(menu, items), OrderError);
});

test("checks what the phone sends", () => {
  const id = crypto.randomUUID();
  const valid = {
    tableCode: id,
    checkoutKey: id,
    paymentMethod: "cash",
    wantsDiscount: true,
    items: [{ menuItemId: id, optionIds: [], quantity: 1, note: "" }],
  };
  const ok = (value: unknown) => orderRequestSchema.safeParse(value).success;
  assert.equal(ok(valid), true);
  assert.equal(ok({ ...valid, paymentMethod: "online" }), false);
  assert.equal(ok({ ...valid, items: [] }), false);
  assert.equal(ok({ ...valid, items: [{ ...valid.items[0], quantity: -1 }] }), false);
});

test("a typed price becomes exact centavos", () => {
  for (const [text, centavos] of [
    ["165", 16500],
    ["₱1,250.50", 125050],
    [" 0.5 ", 50],
    ["19.99", 1999],
    ["", null],
    ["-5", null],
    ["1.999", null],
    ["abc", null],
    ["1234567", null],
  ] as const) {
    assert.equal(parsePeso(text), centavos, text);
  }
});
