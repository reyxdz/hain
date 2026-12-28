"use client";

import { StaffShell } from "@/features/staff/staff-shell";
import { OwnerPage } from "./owner-page";
import { SettingsForm } from "./settings-form";
import { StaffLogins } from "./staff-logins";

export function SettingsScreen() {
  return (
    <StaffShell problem={false}>
      <OwnerPage title="Settings" actions={null} isLoading={false}>
        <SettingsForm />
        <StaffLogins />
      </OwnerPage>
    </StaffShell>
  );
}
