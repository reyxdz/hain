"use client";

import { parsePeso } from "@hain/core";
import { type ChangeEvent, type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Confirm } from "@/components/ui/confirm";
import { ErrorNote } from "@/components/ui/error-note";
import { checkPrice, Field, fieldClass } from "@/components/ui/field";
import { ItemPhoto } from "@/features/menu/item-photo";
import { useStaff } from "@/features/staff/staff-gate";
import type { MenuCategory, MenuEntry } from "@/server/services/restaurants";
import { deleteMenuItem, deletePhoto, saveMenuItem, uploadPhoto } from "./api";
import { type ChoiceGroup, ChoicesEditor } from "./choices-editor";
import { shrinkPhoto } from "./shrink-photo";
import { useSave } from "./use-save";

type Props = {
  item?: MenuEntry;
  categoryId: string;
  categories: MenuCategory[];
  onDone: () => Promise<void>;
};

const priceText = (centavos: number) => String(centavos / 100);

export function ItemEditor({ item, categoryId, categories, onDone }: Props) {
  const { restaurant } = useStaff();
  const [draft, setDraft] = useState({
    categoryId,
    name: item?.name ?? "",
    description: item?.description ?? "",
    price: item ? priceText(item.priceCentavos) : "",
  });
  const [groups, setGroups] = useState<ChoiceGroup[]>(() =>
    (item?.optionGroups ?? []).map(({ id, name, minChoices, options }) => ({
      id,
      name,
      isRequired: minChoices > 0,
      options: options.map((option) => ({
        id: option.id,
        name: option.name,
        price: option.priceCentavos ? priceText(option.priceCentavos) : "",
      })),
    })),
  );
  const [photo, setPhoto] = useState<{ url: string | null; file?: Blob }>({
    url: item?.photoUrl ?? null,
  });
  const [isDeleting, setIsDeleting] = useState(false);
  const { isSaving, error, setError, save } = useSave();

  const change = ({ target }: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setDraft({ ...draft, [target.name]: target.value });

  async function choosePhoto({ target }: ChangeEvent<HTMLInputElement>) {
    const file = target.files?.[0];
    target.value = "";
    if (!file) return;
    setError("");
    try {
      const small = await shrinkPhoto(file);
      setPhoto({ url: URL.createObjectURL(small), file: small });
    } catch {
      setError("That picture can't be used. Please choose a different photo.");
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const priceCentavos = parsePeso(draft.price);
    if (priceCentavos === null) return;
    save(async () => {
      const photoUrl = photo.file ? await uploadPhoto(restaurant.id, photo.file) : photo.url;
      await saveMenuItem({
        id: item?.id ?? crypto.randomUUID(),
        restaurantId: restaurant.id,
        categoryId: draft.categoryId,
        name: draft.name.trim(),
        description: draft.description.trim(),
        priceCentavos,
        photoUrl,
        optionGroups: groups.map(({ id, name, isRequired, options }) => ({
          id,
          name: name.trim(),
          minChoices: isRequired ? 1 : 0,
          maxChoices: isRequired ? 1 : options.length,
          options: options.map((option) => ({
            id: option.id,
            name: option.name.trim(),
            priceCentavos: parsePeso(option.price) ?? 0,
          })),
        })),
      });
      if (item && item.photoUrl !== photoUrl) await deletePhoto(item.photoUrl);
      await onDone();
    });
  }

  if (item && isDeleting) {
    return (
      <Confirm
        title={`Delete ${item.name}?`}
        confirm="Yes, delete it"
        isBusy={isSaving}
        onConfirm={() =>
          save(async () => {
            await deleteMenuItem(item);
            await onDone();
          })
        }
        keep="Keep it"
        onKeep={() => setIsDeleting(false)}
      >
        {error || "Guests won't see it anymore. If you only ran out, mark it as sold out instead."}
      </Confirm>
    );
  }

  return (
    <form onSubmit={submit}>
      <div className="grid gap-6 p-6">
        <h2 className="pr-12 text-3xl font-semibold tracking-tight">
          {item ? "Edit item" : "Add an item"}
        </h2>

        <label className="relative grid aspect-[4/3] cursor-pointer place-items-center overflow-hidden rounded-3xl bg-ground text-lg font-semibold has-focus-visible:outline-3 has-focus-visible:outline-accent">
          {photo.url && <ItemPhoto src={photo.url} className="absolute inset-0 size-full" />}
          <span className="relative rounded-full bg-surface px-5 py-3 shadow-sm">
            {photo.url ? "Change photo" : "Add a photo"}
          </span>
          <input type="file" accept="image/*" onChange={choosePhoto} className="sr-only" />
        </label>

        <Field
          label="Name"
          name="name"
          value={draft.name}
          onChange={change}
          placeholder="Spanish latte"
          maxLength={60}
          required
          pattern=".*\S.*"
          title="Type a name"
        />
        <Field
          label="Price"
          hint="In pesos"
          name="price"
          inputMode="decimal"
          value={draft.price}
          onChange={(event) => {
            checkPrice(event);
            change(event);
          }}
          placeholder="150"
          required
        />
        <Field
          label="Description"
          hint="Optional"
          name="description"
          value={draft.description}
          onChange={change}
          placeholder="Espresso, milk and condensed milk"
          maxLength={120}
        />
        {categories.length > 1 && (
          <label className="block text-lg font-semibold">
            Section
            <select
              name="categoryId"
              value={draft.categoryId}
              onChange={change}
              className={`mt-2 ${fieldClass}`}
            >
              {categories.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        )}
        <ChoicesEditor groups={groups} onChange={setGroups} />
        {item && (
          <button
            type="button"
            onClick={() => setIsDeleting(true)}
            className="min-h-12 text-lg font-semibold text-red-700"
          >
            Delete item
          </button>
        )}
      </div>
      <div className="sticky bottom-0 grid gap-3 border-t border-line bg-surface p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <ErrorNote>{error}</ErrorNote>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? "Saving…" : item ? "Save changes" : "Add to menu"}
        </Button>
      </div>
    </form>
  );
}
