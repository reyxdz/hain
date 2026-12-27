"use client";

import { type ChangeEvent, type FormEvent, useState } from "react";
import { photoUrl } from "@/components/photo-url";
import { RestaurantLogo } from "@/components/restaurant-logo";
import { textColorOn } from "@/components/text-color-on";
import { Button } from "@/components/ui/button";
import { ErrorNote } from "@/components/ui/error-note";
import { Field } from "@/components/ui/field";
import { useStaff } from "@/features/staff/staff-gate";
import { StaffShell } from "@/features/staff/staff-shell";
import { deleteLogo, saveSettings, uploadLogo } from "./api";
import { ChoiceCards } from "./choice-cards";
import { ColorPicker } from "./color-picker";
import { OwnerPage } from "./owner-page";
import { shrinkLogo } from "./shrink-photo";
import { StaffLogins } from "./staff-logins";
import { useSave } from "./use-save";

const card = "grid gap-6 rounded-3xl bg-surface p-5";

export function SettingsScreen() {
  const { restaurant, refresh } = useStaff();
  const { id, name, accent_color, handover, is_vat_registered, logo_path } = restaurant;
  const saved = { name, accent_color, handover, is_vat_registered };
  const [draft, setDraft] = useState(saved);
  const [newLogo, setNewLogo] = useState<{ url: string; file: Blob }>();
  const { isSaving, error, setError, save } = useSave();

  const hasChanges = newLogo || JSON.stringify(draft) !== JSON.stringify(saved);
  const change = (changes: Partial<typeof draft>) => setDraft({ ...draft, ...changes });
  const logo = newLogo?.url ?? (logo_path && photoUrl(logo_path));

  async function chooseLogo({ target }: ChangeEvent<HTMLInputElement>) {
    const file = target.files?.[0];
    target.value = "";
    if (!file) return;
    setError("");
    try {
      const small = await shrinkLogo(file);
      setNewLogo({ url: URL.createObjectURL(small), file: small });
    } catch {
      setError("That picture can't be used. Please choose a different one.");
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    save(async () => {
      const next = { ...draft, name: draft.name.trim() };
      if (newLogo) {
        await saveSettings(id, { ...next, logo_path: await uploadLogo(id, newLogo.file) });
        if (logo_path) await deleteLogo(logo_path);
      } else await saveSettings(id, next);
      await refresh();
      setDraft(next);
      setNewLogo(undefined);
    });
  }

  return (
    <StaffShell problem={false}>
      <OwnerPage title="Settings" actions={null} isLoading={false}>
        <form onSubmit={submit} className="grid gap-5">
          <div className={card}>
            <div
              className="flex items-center gap-4 rounded-2xl p-5 transition-colors duration-200"
              style={{
                background: draft.accent_color,
                color: textColorOn(draft.accent_color),
              }}
            >
              {logo && <RestaurantLogo src={logo} />}
              <p className="min-w-0">
                <span className="block">What guests see</span>
                <span className="block text-2xl font-semibold tracking-tight break-words">
                  {draft.name}
                </span>
              </p>
            </div>
            <Field
              label="Restaurant name"
              value={draft.name}
              onChange={(event) => change({ name: event.target.value })}
              maxLength={60}
              required
              pattern=".*\S.*"
              title="Type a name"
            />
            <label className="grid min-h-14 cursor-pointer place-items-center rounded-2xl bg-ground text-lg font-semibold has-focus-visible:outline-3 has-focus-visible:outline-accent">
              {logo ? "Change logo" : "Add your logo"}
              <input type="file" accept="image/*" onChange={chooseLogo} className="sr-only" />
            </label>
            <ColorPicker
              value={draft.accent_color}
              onChange={(accent_color) => change({ accent_color })}
            />
          </div>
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
          {hasChanges && (
            <div className="sticky bottom-4 z-10 animate-rise rounded-2xl shadow-lg">
              <Button type="submit" disabled={isSaving}>
                {isSaving ? "Saving…" : "Save changes"}
              </Button>
            </div>
          )}
        </form>
        <StaffLogins />
      </OwnerPage>
    </StaffShell>
  );
}
