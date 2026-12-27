import { useEffect, useRef, useState } from "react";

/** A two-note bell. Browsers keep it silent until someone taps the screen. */
export function useChime() {
  const audio = useRef<AudioContext>(null);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    const context = new AudioContext();
    audio.current = context;
    const update = () => setIsMuted(context.state === "suspended");
    const unlock = () => context.resume();
    update();
    context.addEventListener("statechange", update);
    window.addEventListener("pointerdown", unlock);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      context.removeEventListener("statechange", update);
      context.close();
    };
  }, []);

  function chime() {
    const context = audio.current;
    if (context?.state !== "running") return;
    for (const [frequency, delay] of [
      [880, 0],
      [1175, 0.18],
    ] as const) {
      const start = context.currentTime + delay;
      const note = context.createOscillator();
      const volume = context.createGain();
      note.frequency.value = frequency;
      volume.gain.setValueAtTime(0.5, start);
      volume.gain.exponentialRampToValueAtTime(0.001, start + 0.9);
      note.connect(volume).connect(context.destination);
      note.start(start);
      note.stop(start + 0.9);
    }
  }

  return { chime, isMuted };
}
