import { z } from "zod";
import type { StaffOrder } from "./api";

const optionsSchema = z.array(z.object({ name: z.string() }));

export function OrderItems({ items }: { items: StaffOrder["items"] }) {
  return (
    <ul className="grid gap-3 text-xl">
      {items.map(({ id, quantity, name, options, note }) => (
        <li key={id} className="flex gap-3">
          <span className="min-w-7 font-semibold tabular-nums">{quantity}</span>
          <span className="min-w-0 flex-1">
            <span className="font-semibold">{name}</span>
            <span className="block text-lg text-soft">
              {optionsSchema
                .parse(options)
                .map((option) => option.name)
                .join(", ")}
            </span>
            {note && (
              <span className="mt-1 block rounded-xl bg-[#f2b632] px-3 py-1.5 text-lg font-semibold break-words text-[#0c231b]">
                {note}
              </span>
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}
