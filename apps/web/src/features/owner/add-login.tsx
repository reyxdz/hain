"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { ErrorNote } from "@/components/ui/error-note";
import { Field } from "@/components/ui/field";
import { addLogin } from "./api";
import { ChoiceCards } from "./choice-cards";
import { useSave } from "./use-save";

export function AddLogin({ onDone }: { onDone: () => Promise<void> }) {
  const [role, setRole] = useState<"cashier" | "kitchen">("cashier");
  const { isSaving, error, save } = useSave();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    save(async () => {
      await addLogin({
        role,
        email: String(form.get("email")),
        password: String(form.get("password")),
      });
      await onDone();
    });
  }

  return (
    <form onSubmit={submit} className="grid gap-5 p-6">
      <h2 className="pr-12 text-3xl font-semibold tracking-tight">Add a staff login</h2>
      <ChoiceCards
        title="What will they do?"
        name="role"
        value={role}
        choices={[
          { value: "cashier", label: "Cashier", hint: "Takes payments. Also sees the kitchen." },
          { value: "kitchen", label: "Kitchen", hint: "Sees paid orders only." },
        ]}
        onChange={setRole}
      />
      <Field label="Email" name="email" type="email" autoComplete="off" required />
      <PasswordField />
      <p className="text-lg text-soft">Give them this email and password so they can sign in.</p>
      <ErrorNote>{error}</ErrorNote>
      <Button type="submit" disabled={isSaving}>
        Add login
      </Button>
    </form>
  );
}

/** Shown as plain text, because the owner has to pass it on. */
export function PasswordField() {
  return (
    <Field
      label="Password"
      hint="At least 8 characters"
      name="password"
      autoComplete="off"
      autoCapitalize="none"
      spellCheck={false}
      minLength={8}
      maxLength={72}
      required
    />
  );
}
