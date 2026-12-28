"use client";

import type { ReactNode } from "react";
import { HainLogo } from "@/components/hain-logo";
import { supabase } from "@/features/staff/api";
import { Notice, useStaff } from "@/features/staff/staff-gate";
import { SettingsForm } from "./settings-form";

const signOut = () => supabase.auth.signOut();

/** A restaurant opens once its owner has added a logo. The database refuses orders until then. */
export function SetupGate({ children }: { children: ReactNode }) {
  const { role, restaurant } = useStaff();
  if (restaurant.logo_path) return children;
  if (role !== "owner") {
    return (
      <Notice title="Not open yet" action="Sign out" onAction={signOut}>
        The owner still has to finish setting up {restaurant.name}.
      </Notice>
    );
  }
  return (
    <div className="min-h-dvh bg-ground text-ink">
      <main className="mx-auto max-w-3xl p-5">
        <div className="flex items-center justify-between">
          <HainLogo className="text-2xl" />
          <button type="button" onClick={signOut} className="min-h-12 px-2 text-lg font-semibold">
            Sign out
          </button>
        </div>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight">Set up your restaurant</h1>
        <p className="mt-1 mb-5 text-lg text-soft">
          Start with your logo. You can change everything later in Settings.
        </p>
        <SettingsForm />
      </main>
    </div>
  );
}
