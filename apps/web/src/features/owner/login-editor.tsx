"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Confirm } from "@/components/ui/confirm";
import { ErrorNote } from "@/components/ui/error-note";
import { PasswordField } from "./add-login";
import { changePassword, removeLogin, type StaffLogin } from "./api";
import { useSave } from "./use-save";

type Props = { login: StaffLogin; onDone: () => Promise<void> };

export function LoginEditor({ login, onDone }: Props) {
  const [isRemoving, setIsRemoving] = useState(false);
  const { isSaving, error, save } = useSave();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = String(new FormData(event.currentTarget).get("password"));
    save(async () => {
      await changePassword(login.user_id, password);
      await onDone();
    });
  }

  if (isRemoving) {
    return (
      <Confirm
        title="Remove this login?"
        confirm="Yes, remove it"
        isBusy={isSaving}
        onConfirm={() =>
          save(async () => {
            await removeLogin(login.user_id);
            await onDone();
          })
        }
        keep="Keep it"
        onKeep={() => setIsRemoving(false)}
      >
        {error || `${login.email} won't be able to see or change anything anymore.`}
      </Confirm>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-5 p-6">
      <h2 className="pr-12 text-3xl font-semibold tracking-tight">Change password</h2>
      <p className="text-lg break-words text-soft">For {login.email}</p>
      <PasswordField />
      <ErrorNote>{error}</ErrorNote>
      <Button type="submit" disabled={isSaving}>
        Save new password
      </Button>
      <button
        type="button"
        onClick={() => setIsRemoving(true)}
        className="min-h-12 text-lg font-semibold text-red-700"
      >
        Remove this login
      </button>
    </form>
  );
}
