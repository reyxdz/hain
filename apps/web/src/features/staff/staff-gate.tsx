"use client";

import { lightTheme } from "@hain/core";
import { createContext, type ReactNode, useContext, useEffect, useState } from "react";
import { HainLogo } from "@/components/hain-logo";
import { Button } from "@/components/ui/button";
import { getMembership, type Membership, supabase } from "./api";
import { SignIn } from "./sign-in";

type Staff = Membership & { refresh: () => Promise<void> };
const StaffContext = createContext<Staff | null>(null);

export function useStaff() {
  const staff = useContext(StaffContext);
  if (!staff) throw new Error("useStaff needs StaffGate");
  return staff;
}

/** Shows the staff screens only to someone signed in and linked to a restaurant. */
export function StaffGate({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<string | null>();
  const [staff, setStaff] = useState<Membership | null>();
  const [attempt, setAttempt] = useState(0);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_, session) => {
      setUserId(session?.user.id ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new attempt loads it again.
  useEffect(() => {
    setStaff(undefined);
    setHasFailed(false);
    if (userId) {
      getMembership(userId)
        .then(setStaff)
        .catch(() => setHasFailed(true));
    }
  }, [userId, attempt]);

  if (userId === null) return <SignIn />;
  if (staff && userId) {
    const { main_color, second_color } = staff.restaurant;
    const refresh = async () => setStaff(await getMembership(userId));
    return (
      <StaffContext value={{ ...staff, refresh }}>
        <div style={lightTheme({ main: main_color, second: second_color })}>{children}</div>
      </StaffContext>
    );
  }
  if (hasFailed) {
    return (
      <Notice title="No connection" action="Try again" onAction={() => setAttempt(attempt + 1)}>
        Check the internet on this device, then try again.
      </Notice>
    );
  }
  if (staff === null) {
    return (
      <Notice title="Almost there" action="Sign out" onAction={() => supabase.auth.signOut()}>
        This login isn't linked to a restaurant yet. Please ask the owner.
      </Notice>
    );
  }
  return (
    <main
      role="status"
      aria-label="Loading"
      className="grid min-h-dvh place-items-center bg-ground"
    >
      <HainLogo className="animate-pulse text-4xl" />
    </main>
  );
}

type NoticeProps = { title: string; children: ReactNode; action: string; onAction: () => void };

export function Notice({ title, children, action, onAction }: NoticeProps) {
  return (
    <main className="mx-auto grid min-h-dvh max-w-sm animate-rise content-center gap-4 p-6 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      <p className="text-lg text-soft">{children}</p>
      <Button onClick={onAction}>{action}</Button>
    </main>
  );
}
