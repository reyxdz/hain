"use client";

import { formatPeso, type OrderRequestItem } from "@hain/core";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Stepper } from "@/components/ui/stepper";
import type { MenuEntry } from "@/server/services/restaurants";
import { ItemPhoto } from "./item-photo";

type OptionGroup = MenuEntry["optionGroups"][number];
type Props = {
  item: MenuEntry;
  /** What the guest chose before, when they are changing it. */
  chosen?: OrderRequestItem;
  onSave: (item: OrderRequestItem, photo: HTMLElement | null) => void;
};

export function ItemForm({ item, chosen: before, onSave }: Props) {
  const photo = useRef<HTMLImageElement>(null);
  const [quantity, setQuantity] = useState(before?.quantity ?? 1);
  const [note, setNote] = useState(before?.note ?? "");
  // Required choices start with the first options, so guests can add right away.
  const [optionIds, setOptionIds] = useState(
    () =>
      before?.optionIds ??
      item.optionGroups.flatMap(({ options, minChoices }) =>
        options.slice(0, minChoices).map(({ id }) => id),
      ),
  );

  const extraCentavos = item.optionGroups
    .flatMap(({ options }) => options)
    .filter(({ id }) => optionIds.includes(id))
    .reduce((sum, { priceCentavos }) => sum + priceCentavos, 0);

  const chosenIn = ({ options }: OptionGroup) =>
    optionIds.filter((id) => options.some((o) => o.id === id));

  function toggle(group: OptionGroup, id: string) {
    const chosen = chosenIn(group);
    const others = optionIds.filter((other) => !chosen.includes(other));
    if (isSingleChoice(group)) setOptionIds([...others, id]);
    else if (chosen.includes(id)) setOptionIds(optionIds.filter((other) => other !== id));
    else setOptionIds([...optionIds, id]);
  }

  const isComplete = item.optionGroups.every((group) => chosenIn(group).length >= group.minChoices);

  return (
    <div>
      {item.photoUrl && (
        <ItemPhoto ref={photo} src={item.photoUrl} className="aspect-[4/3] max-h-[45dvh] w-full" />
      )}
      <div className="px-5 pt-6">
        <h2 className="pr-12 text-3xl font-semibold tracking-tight">{item.name}</h2>
        {item.description && <p className="mt-1 text-lg text-soft">{item.description}</p>}

        {item.optionGroups.map((group) => {
          const chosen = chosenIn(group);
          const isFull = !isSingleChoice(group) && chosen.length >= group.maxChoices;
          return (
            <fieldset key={group.id} className="mt-7">
              <legend className="text-lg font-semibold">
                {group.name} <span className="font-normal text-soft">{hint(group)}</span>
              </legend>
              {group.options.map(({ id, name, priceCentavos }) => (
                <label
                  key={id}
                  className="flex min-h-14 items-center gap-3 border-b border-line has-disabled:opacity-40"
                >
                  <input
                    type={isSingleChoice(group) ? "radio" : "checkbox"}
                    name={group.id}
                    checked={chosen.includes(id)}
                    disabled={isFull && !chosen.includes(id)}
                    onChange={() => toggle(group, id)}
                    className="size-6 accent-accent"
                  />
                  <span className="flex-1 text-lg">{name}</span>
                  {priceCentavos > 0 && (
                    <span className="text-soft">+{formatPeso(priceCentavos)}</span>
                  )}
                </label>
              ))}
            </fieldset>
          );
        })}

        <label className="mt-7 block text-lg font-semibold">
          Note for the kitchen <span className="font-normal text-soft">Optional</span>
          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            maxLength={200}
            rows={2}
            placeholder="Anything we should know?"
            className="mt-2 block w-full resize-none rounded-2xl bg-ground p-4 font-normal placeholder:text-soft"
          />
        </label>
      </div>

      <div className="sticky bottom-0 mt-6 flex items-center gap-2 border-t border-line bg-surface p-3 sm:gap-4 sm:p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <Stepper label="Quantity" value={quantity} min={1} onChange={setQuantity} />
        <Button
          disabled={!isComplete}
          onClick={() => onSave({ menuItemId: item.id, optionIds, quantity, note }, photo.current)}
        >
          {before ? "Save" : "Add"}{" "}
          <span>{formatPeso((item.priceCentavos + extraCentavos) * quantity)}</span>
        </Button>
      </div>
    </div>
  );
}

const isSingleChoice = ({ minChoices, maxChoices }: OptionGroup) =>
  minChoices === 1 && maxChoices === 1;

function hint({ minChoices, maxChoices }: OptionGroup) {
  if (minChoices === maxChoices) return `Choose ${minChoices}`;
  return minChoices > 0 ? `Choose ${minChoices} to ${maxChoices}` : `Choose up to ${maxChoices}`;
}
