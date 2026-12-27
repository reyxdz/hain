import { useState } from "react";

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
      const isTaken = (cause as { code?: string }).code === "23505";
      setError(
        isTaken
          ? "Another table already has that name. Please choose a different one."
          : "That didn't save. Check the internet and try again.",
      );
    }
    setIsSaving(false);
  }

  return { isSaving, error, setError, save };
}
