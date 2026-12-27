"use client";

import { type FormEvent, useState } from "react";
import { tableName } from "@/components/table-name";
import { Button } from "@/components/ui/button";
import { ErrorNote } from "@/components/ui/error-note";
import { Field } from "@/components/ui/field";
import { useStaff } from "@/features/staff/staff-gate";
import { addTables, type DiningTable } from "./api";
import { useSave } from "./use-save";

type Props = { tables: DiningTable[]; onDone: () => Promise<void> };

/** Numbers continue from the highest one, so an owner never types 20 names. */
export function AddTables({ tables, onDone }: Props) {
  const { restaurant } = useStaff();
  const [count, setCount] = useState("");
  const { isSaving, error, save } = useSave();

  const highest = Math.max(
    0,
    ...tables.map(({ label }) => (/^\d{1,4}$/.test(label) ? Number(label) : 0)),
  );
  const labels = Array.from({ length: Math.min(50, Number(count) || 0) }, (_, index) =>
    String(highest + 1 + index),
  );

  function submit(event: FormEvent) {
    event.preventDefault();
    save(async () => {
      await addTables(restaurant.id, labels);
      await onDone();
    });
  }

  return (
    <form onSubmit={submit} className="grid gap-5 p-6">
      <h2 className="pr-12 text-3xl font-semibold tracking-tight">Add tables</h2>
      <Field
        label="How many?"
        type="number"
        inputMode="numeric"
        min={1}
        max={50}
        required
        placeholder="10"
        value={count}
        onChange={(event) => setCount(event.target.value)}
      />
      <p className="text-lg text-soft">
        {labels.length > 1
          ? `This adds tables ${labels[0]} to ${labels.at(-1)}. `
          : labels.length === 1 && `This adds ${tableName(labels[0] as string, "table")}. `}
        You can rename any table after.
      </p>
      <ErrorNote>{error}</ErrorNote>
      <Button type="submit" disabled={isSaving}>
        Add tables
      </Button>
    </form>
  );
}
