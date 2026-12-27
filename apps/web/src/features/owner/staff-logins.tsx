"use client";

import { useCallback } from "react";
import { Button } from "@/components/ui/button";
import { ErrorNote } from "@/components/ui/error-note";
import { Sheet, useSheet } from "@/components/ui/sheet";
import { useStaff } from "@/features/staff/staff-gate";
import { AddLogin } from "./add-login";
import { getLogins, type StaffLogin } from "./api";
import { LoginEditor } from "./login-editor";
import { useData } from "./use-data";

const roles = { owner: "Owner", cashier: "Cashier", kitchen: "Kitchen" };

export function StaffLogins() {
  const { restaurant } = useStaff();
  const load = useCallback(() => getLogins(restaurant.id), [restaurant.id]);
  const { data: logins = [], problem, reload } = useData(load);
  const addSheet = useSheet<true>();
  const loginSheet = useSheet<StaffLogin>();

  return (
    <section className="mt-10">
      <h2 className="text-2xl font-semibold tracking-tight">Staff logins</h2>
      <p className="mt-1 mb-4 text-lg text-soft">
        Staff sign in at{" "}
        <span className="font-semibold break-all text-ink">{`${window.location.host}/staff`}</span>
      </p>
      <ErrorNote>{problem || ""}</ErrorNote>
      <ul className="mb-4 rounded-3xl bg-surface px-5">
        {logins.map((login) => (
          <li
            key={login.user_id}
            className="flex min-h-20 items-center gap-3 border-b border-line text-lg last:border-0"
          >
            <p className="min-w-0 flex-1">
              <span className="block font-semibold">{roles[login.role]}</span>
              <span className="block break-all text-soft">{login.email}</span>
            </p>
            {login.role !== "owner" && (
              <button
                type="button"
                aria-label={`Edit ${login.email}`}
                onClick={() => loginSheet.open(login)}
                className="min-h-12 rounded-full bg-ground px-5 font-semibold"
              >
                Edit
              </button>
            )}
          </li>
        ))}
      </ul>
      <Button look="surface" onClick={() => addSheet.open(true)}>
        Add a staff login
      </Button>

      <Sheet label="Add a staff login" isOpen={addSheet.isOpen} onClose={addSheet.close}>
        {addSheet.value && (
          <AddLogin
            key={addSheet.key}
            onDone={async () => {
              await reload();
              addSheet.close();
            }}
          />
        )}
      </Sheet>
      <Sheet label="Staff login" isOpen={loginSheet.isOpen} onClose={loginSheet.close}>
        {loginSheet.value && (
          <LoginEditor
            key={loginSheet.key}
            login={loginSheet.value}
            onDone={async () => {
              await reload();
              loginSheet.close();
            }}
          />
        )}
      </Sheet>
    </section>
  );
}
