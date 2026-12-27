type Place = "localStorage" | "sessionStorage";

/** Things kept on the guest's phone. Some browsers block this, and ordering must still work there. */
export function readSaved<T>(place: Place, key: string): T | null {
  try {
    return JSON.parse(window[place].getItem(key) ?? "null");
  } catch {
    return null;
  }
}

export function save(place: Place, key: string, value: unknown) {
  try {
    window[place].setItem(key, JSON.stringify(value));
  } catch {
    // It lasts until the page closes.
  }
}
