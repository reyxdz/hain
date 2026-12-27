import { useState } from "react";
import { SaveError } from "./api";

/** Runs a save, and explains what to do when it fails. */
export function useSave() {
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  async function save(action: () => Promise<unknown>) {
    setIsSaving(true);
    setError("");
    try {
      await action();
    } catch (cause) {
      setError(
        cause instanceof SaveError
          ? cause.message
          : "That didn't save. Check the internet and try again.",
      );
    }
    setIsSaving(false);
  }

  return { isSaving, error, setError, save };
}
