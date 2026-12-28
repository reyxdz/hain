# Check a screen in a browser

Tests can't tell you that a screen looks right. `scripts/screenshot.mjs` opens your own Chrome, without adding a library, and saves a picture for the pull request:

```sh
pnpm screenshot '{"url":"http://localhost:3000/staff","out":"tmp/sign-in.png"}'
```

To get past a login or into a sheet, add steps. Fields are found by their label, and buttons by their text:

```json
{
  "url": "http://localhost:3000/staff",
  "out": "tmp/settings.png",
  "width": 320,
  "steps": [
    { "fill": { "Email": "owner@kape-alon.test", "Password": "hain-local" }, "click": "Sign in" },
    { "click": "Settings" }
  ]
}
```

- `width` and `height` start at 412 by 839, a common phone. Also check 320, 768 and 1440 wide.
- `wait` is how many milliseconds to wait after loading and after each step. It starts at 2000.
- Set `CHROME_PATH` if Chrome isn't found.
- Git ignores `tmp/`. Drag the pictures into the pull request on GitHub.

## Look for

- Text that is cut off, or anything wider than the screen
- Both sample restaurants, because their colors differ, and the dark kitchen screen
- A long restaurant name, a long note, an item without a photo, and an item that is sold out
- Empty, loading and "no internet" states

This is desktop Chrome pretending to be a phone. Check anything about real phones, such as the keyboard, sound or installing the app, on a real phone.
