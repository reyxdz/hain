"use client";

import { type FormEvent, useEffect, useState } from "react";
import { tableName } from "@/components/table-name";
import { Button, buttonClass } from "@/components/ui/button";
import { Confirm } from "@/components/ui/confirm";
import { ErrorNote } from "@/components/ui/error-note";
import { Field } from "@/components/ui/field";
import { useStaff } from "@/features/staff/staff-gate";
import { type DiningTable, updateTable } from "./api";
import { drawTableCard } from "./table-card";
import { useSave } from "./use-save";

type Props = { table: DiningTable; onDone: () => Promise<void> };

export function TableEditor({ table, onDone }: Props) {
  const { restaurant } = useStaff();
  const [card, setCard] = useState("");
  const [label, setLabel] = useState(table.label);
  const [asking, setAsking] = useState<"replace" | "remove">();
  const name = tableName(table.label, "table");
  const { isSaving, error, save } = useSave();

  useEffect(() => {
    drawTableCard(restaurant, table).then(setCard);
  }, [restaurant, table]);

  const change = (changes: Parameters<typeof updateTable>[1]) =>
    save(async () => {
      await updateTable(table.id, changes);
      await onDone();
    });

  function rename(event: FormEvent) {
    event.preventDefault();
    change({ label: label.trim() });
  }

  if (asking) {
    const isRemoving = asking === "remove";
    return (
      <Confirm
        title={isRemoving ? `Remove ${name}?` : "Make a new QR code?"}
        confirm={isRemoving ? "Yes, remove it" : "Yes, make a new one"}
        isBusy={isSaving}
        onConfirm={() => change(isRemoving ? { is_active: false } : { code: crypto.randomUUID() })}
        keep={isRemoving ? "Keep the table" : "Keep the old one"}
        onKeep={() => setAsking(undefined)}
      >
        {error ||
          (isRemoving
            ? "Its QR code will stop working. Past orders are kept."
            : `The code now on ${name} will stop working. You'll need to print the new one.`)}
      </Confirm>
    );
  }

  return (
    <div className="grid gap-5 p-6">
      <h2 className="pr-12 text-3xl font-semibold tracking-tight">{tableName(table.label)}</h2>
      <div className="mx-auto aspect-[12/17] w-56 overflow-hidden rounded-2xl bg-ground">
        {card && (
          // biome-ignore lint/performance/noImgElement: drawn on this device.
          <img src={card} alt={`QR code for ${name}`} className="animate-rise" />
        )}
      </div>
      <a href={card || undefined} download={`table-${table.label}.png`} className={buttonClass()}>
        Download QR code
      </a>
      <form onSubmit={rename} className="grid gap-3">
        <Field
          label="Table number or name"
          value={label}
          onChange={(event) => setLabel(event.target.value)}
          maxLength={20}
          required
          pattern=".*\S.*"
          title="Type a name"
        />
        <ErrorNote>{error}</ErrorNote>
        {label.trim() !== table.label && (
          <Button type="submit" look="secondary" disabled={isSaving}>
            Save name
          </Button>
        )}
      </form>
      <div className="grid grid-cols-2 gap-2">
        <Button look="secondary" onClick={() => setAsking("replace")}>
          New QR code
        </Button>
        <Button look="secondary" onClick={() => setAsking("remove")}>
          Remove table
        </Button>
      </div>
    </div>
  );
}
