"use client";

import { suggestThemes } from "@hain/core";
import { type FormEvent, useEffect, useState } from "react";
import { photoUrl } from "@/components/photo-url";
import { Button } from "@/components/ui/button";
import { ErrorNote } from "@/components/ui/error-note";
import { Field } from "@/components/ui/field";
import { useStaff } from "@/features/staff/staff-gate";
import { deleteFile, saveSettings, uploadCover, uploadLogo } from "./api";
import { ChoiceCards } from "./choice-cards";
import { getLogoColors } from "./logo-colors";
import { PictureButton } from "./picture-button";
import { shrinkLogo, shrinkPhoto } from "./shrink-photo";
import { ThemePicker } from "./theme-picker";
import { ThemePreview } from "./theme-preview";
import { useSave } from "./use-save";

const card = "grid grid-cols-1 gap-6 rounded-3xl bg-surface p-5";

/** A picture chosen on this device, not uploaded yet. */
type NewPicture = { url: string; file: Blob };

/** Everything about the restaurant. New owners fill it in first, starting with their logo. */
export function SettingsForm() {
  const { restaurant, refresh } = useStaff();
  const { id, logo_path, cover_path, name, main_color, second_color } = restaurant;
  const { handover, is_vat_registered } = restaurant;
  const saved = { name, main_color, second_color, handover, is_vat_registered };
  const [draft, setDraft] = useState(saved);
  const [newLogo, setNewLogo] = useState<NewPicture>();
  // Null means the owner removed it.
  const [newCover, setNewCover] = useState<NewPicture | null>();
  const [colors, setColors] = useState<string[]>();
  const { isSaving, error, setError, save } = useSave();

  const isNew = !logo_path;
  const logo = newLogo?.url ?? (logo_path && photoUrl(logo_path));
  const cover =
    newCover === undefined ? cover_path && photoUrl(cover_path) : (newCover?.url ?? null);
  const theme = { main: draft.main_color, second: draft.second_color };
  const hasChanges =
    newLogo || newCover !== undefined || JSON.stringify(draft) !== JSON.stringify(saved);

  const change = (changes: Partial<typeof draft>) =>
    setDraft((current) => ({ ...current, ...changes }));

  useEffect(() => {
    if (!logo) return;
    let isCurrent = true;
    getLogoColors(logo)
      .then((found) => {
        if (!isCurrent) return;
        setColors(found);
        // New owners see their own colors right away. Later, a new logo only suggests.
        const [first] = suggestThemes(found);
        if (isNew && first) {
          setDraft((current) => ({
            ...current,
            main_color: first.main,
            second_color: first.second,
          }));
        }
      })
      .catch(() => setColors(undefined));
    return () => {
      isCurrent = false;
    };
  }, [logo, isNew]);

  async function choose(file: File, shrink: typeof shrinkLogo, use: (picture: NewPicture) => void) {
    setError("");
    try {
      const small = await shrink(file);
      use({ url: URL.createObjectURL(small), file: small });
    } catch {
      setError("That picture can't be used. Please choose a different one.");
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    save(async () => {
      const next = { ...draft, name: draft.name.trim() };
      const paths = {
        logo_path: newLogo ? await uploadLogo(id, newLogo.file) : logo_path,
        cover_path:
          newCover === undefined ? cover_path : newCover && (await uploadCover(id, newCover.file)),
      };
      await saveSettings(id, { ...next, ...paths });
      if (paths.logo_path !== logo_path) await deleteFile(logo_path);
      if (paths.cover_path !== cover_path) await deleteFile(cover_path);
      await refresh();
      setDraft(next);
      setNewLogo(undefined);
      setNewCover(undefined);
    });
  }

  return (
    <form onSubmit={submit} className="grid grid-cols-1 gap-5">
      <div className={card}>
        <Field
          label="Restaurant name"
          value={draft.name}
          onChange={(event) => change({ name: event.target.value })}
          maxLength={60}
          required
          pattern=".*\S.*"
          title="Type a name"
        />
        <div className="grid gap-2">
          <h2 className="text-lg font-semibold">
            Logo <span className="font-normal text-soft">Your colors come from it</span>
          </h2>
          {logo && (
            // biome-ignore lint/performance/noImgElement: already the right size.
            <img
              src={logo}
              alt="Your logo"
              className="mx-auto my-2 size-32 animate-rise object-contain"
            />
          )}
          <PictureButton onChoose={(file) => choose(file, shrinkLogo, setNewLogo)}>
            {logo ? "Change logo" : "Add your logo"}
          </PictureButton>
          {colors?.length === 0 && (
            <p role="alert" className="text-lg font-semibold">
              Your logo is all white, so guests won't see it. Please use one with color.
            </p>
          )}
        </div>
      </div>

      {logo && (
        <div className={`${card} animate-rise`}>
          <h2 className="-mb-3 text-2xl font-semibold tracking-tight">How it will look</h2>
          {/* Stays in view while the owner tries colors, on screens tall enough for both. */}
          <div className="top-0 z-1 bg-surface pt-3 [@media(min-height:43rem)]:sticky">
            <ThemePreview theme={theme} name={draft.name} logo={logo} cover={cover} />
          </div>
          <ThemePicker
            colors={colors ?? []}
            theme={theme}
            onChange={({ main, second }) => change({ main_color: main, second_color: second })}
          />
          <div className="grid gap-2">
            <h2 className="text-lg font-semibold">
              Cover photo{" "}
              <span className="font-normal text-soft">Optional, at the top of your menu</span>
            </h2>
            <PictureButton onChoose={(file) => choose(file, shrinkPhoto, setNewCover)}>
              {cover ? "Change cover photo" : "Add a cover photo"}
            </PictureButton>
            {cover && (
              <button
                type="button"
                onClick={() => setNewCover(cover_path ? null : undefined)}
                className="min-h-12 text-lg font-semibold"
              >
                Remove cover photo
              </button>
            )}
          </div>
        </div>
      )}

      <div className={card}>
        <ChoiceCards
          title="When food is ready"
          name="handover"
          value={draft.handover}
          choices={[
            { value: "table", label: "We bring it to the table" },
            { value: "number", label: "Guests pick it up when we call their number" },
          ]}
          onChange={(handover) => change({ handover })}
        />
      </div>
      <div className={card}>
        <ChoiceCards
          title="Is your restaurant VAT-registered?"
          name="vat"
          value={draft.is_vat_registered ? "yes" : "no"}
          choices={[
            { value: "yes", label: "Yes" },
            { value: "no", label: "No" },
          ]}
          onChange={(answer) => change({ is_vat_registered: answer === "yes" })}
        />
        <p className="-mt-3 text-soft">
          This changes how senior and PWD discounts are calculated. If you aren't sure, ask your
          accountant.
        </p>
      </div>
      <ErrorNote>{error}</ErrorNote>
      {isNew && !logo && (
        <p className="text-center text-lg text-soft">Add your logo to open your restaurant.</p>
      )}
      {logo && (isNew || hasChanges) && (
        <div className="sticky bottom-4 z-10 animate-rise rounded-2xl shadow-lg">
          <Button type="submit" disabled={isSaving}>
            {isSaving ? "Saving…" : isNew ? "Open my restaurant" : "Save changes"}
          </Button>
        </div>
      )}
    </form>
  );
}
