"use client";

import { type FormEvent, useState } from "react";
import { HainLogo } from "@/components/hain-logo";
import { Button } from "@/components/ui/button";
import { ErrorNote } from "@/components/ui/error-note";
import { Field } from "@/components/ui/field";
import { supabase } from "./api";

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
        className="mx-auto grid w-full max-w-sm animate-rise gap-5 rounded-[1.75rem] bg-surface p-7"
      >
        <HainLogo className="text-3xl" />
        <h1 className="text-2xl font-semibold tracking-tight">Staff sign in</h1>
        <Field label="Email" name="email" type="email" autoComplete="username" required />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
        <ErrorNote>{error}</ErrorNote>
        <Button type="submit" disabled={isSending}>
          Sign in
        </Button>
      </form>
    </main>
  );
}
