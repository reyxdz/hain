"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto grid min-h-dvh max-w-sm content-center gap-4 p-6 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">Something went wrong</h1>
      <p className="text-lg text-soft">Check your internet connection, then try again.</p>
      <Button onClick={reset}>Try again</Button>
    </main>
  );
}
