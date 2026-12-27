"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { ErrorNote } from "@/components/ui/error-note";
import { Field } from "@/components/ui/field";
import { useStaff } from "@/features/staff/staff-gate";
import type { MenuCategory } from "@/server/services/restaurants";
import { addCategory, deleteCategory, renameCategory } from "./api";
import { useSave } from "./use-save";

type Props = {
  category?: MenuCategory;
  categories: MenuCategory[];
  onDone: () => Promise<void>;
};

export function SectionEditor({ category, categories, onDone }: Props) {
  const { restaurant } = useStaff();
  const [name, setName] = useState(category?.name ?? "");
  const { isSaving, error, save } = useSave();

  function submit(event: FormEvent) {
    event.preventDefault();
    save(async () => {
      if (category) await renameCategory(category.id, name.trim());
      else
        await addCategory(
          restaurant.id,
          name.trim(),
          categories.map(({ id }) => id),
        );
      await onDone();
    });
  }

  return (
    <form onSubmit={submit} className="grid gap-5 p-6">
      <h2 className="pr-12 text-3xl font-semibold tracking-tight">
        {category ? "Edit section" : "Add a section"}
      </h2>
      <Field
        label="Name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="Coffee"
        maxLength={40}
        required
        pattern=".*\S.*"
        title="Type a name"
      />
      <ErrorNote>{error}</ErrorNote>
      <Button type="submit" disabled={isSaving}>
        {category ? "Save name" : "Add section"}
      </Button>
      {category &&
        (category.items.length === 0 ? (
          <Button
            look="secondary"
            disabled={isSaving}
            onClick={() =>
              save(async () => {
                await deleteCategory(category.id);
                await onDone();
              })
            }
          >
            Delete section
          </Button>
        ) : (
          <p className="text-center text-soft">
            To delete this section, move or delete its items first.
          </p>
        ))}
    </form>
  );
}
