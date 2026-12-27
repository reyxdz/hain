"use client";

import { type FormEvent, useState } from "react";
import { HainLogo } from "@/components/hain-logo";
import { Button } from "@/components/ui/button";
import { supabase } from "./api";

const field = "mt-2 block min-h-14 w-full rounded-2xl bg-ground px-4 text-lg font-normal";

export function SignIn() {
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setIsSending(true);
    setError("");
    const { error } = await supabase.auth.signInWithPassword({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });
    setIsSending(false);
    if (error) {
      setError(
        error.code === "invalid_credentials"
          ? "That email or password isn't right. Please try again."
          : "We couldn't sign you in. Check the internet and try again.",
      );
    }
  }

  return (
    <main className="grid min-h-dvh content-center bg-accent p-5">
      <form
        onSubmit={signIn}
        className="mx-auto grid w-full max-w-sm animate-rise gap-5 rounded-[1.75rem] bg-surface p-7 text-lg font-semibold"
      >
        <HainLogo className="text-3xl" />
        <h1 className="text-2xl tracking-tight">Staff sign in</h1>
        <label>
          Email
          <input name="email" type="email" autoComplete="username" required className={field} />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className={field}
          />
        </label>
        {error && (
          <p role="alert" className="animate-rise rounded-2xl bg-red-50 p-4 text-base text-red-800">
            {error}
          </p>
        )}
        <Button type="submit" disabled={isSending}>
          Sign in
        </Button>
      </form>
    </main>
  );
}
