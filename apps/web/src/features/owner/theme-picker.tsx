import { suggestThemes, type Theme } from "@hain/core";

type Props = { colors: string[]; theme: Theme; onChange: (theme: Theme) => void };

const isSame = (one: string, other: string) => one.toUpperCase() === other.toUpperCase();

/** Ready-made themes from the logo's colors, or any two colors the owner picks. */
export function ThemePicker({ colors, theme, onChange }: Props) {
  const themes = suggestThemes(colors);
  return (
    <div className="grid gap-6">
      {themes.length > 0 && (
        <fieldset>
          <legend className="mb-2 text-lg font-semibold">
            Themes from your logo <span className="font-normal text-soft">Tap to try one</span>
          </legend>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {themes.map(({ main, second }, index) => (
              <label
                key={main}
                className="cursor-pointer rounded-2xl bg-ground p-2 text-center leading-tight font-semibold outline-offset-2 transition-transform duration-150 active:scale-[0.97] has-checked:outline-3 has-checked:outline-ink"
              >
                <input
                  type="radio"
                  name="theme"
                  className="sr-only"
                  checked={isSame(main, theme.main) && isSame(second, theme.second)}
                  onChange={() => onChange({ main, second })}
                />
                <span
                  aria-hidden="true"
                  className="flex h-16 items-end justify-end rounded-xl p-2"
                  style={{ background: main }}
                >
                  <span className="size-7 rounded-full" style={{ background: second }} />
                </span>
                <span className="grid min-h-12 place-items-center">Theme {index + 1}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <ColorRow
        title="Main color"
        hint="The top of the menu and big buttons"
        colors={colors}
        value={theme.main}
        onChange={(main) => onChange({ ...theme, main })}
      />
      <ColorRow
        title="Second color"
        hint="Small highlights, and kitchen buttons"
        colors={colors}
        value={theme.second}
        onChange={(second) => onChange({ ...theme, second })}
      />
    </div>
  );
}

type RowProps = {
  title: string;
  hint: string;
  colors: string[];
  value: string;
  onChange: (color: string) => void;
};

function ColorRow({ title, hint, colors, value, onChange }: RowProps) {
  const isOwnColor = colors.every((color) => !isSame(color, value));
  return (
    <fieldset>
      <legend className="mb-3 text-lg font-semibold">
        {title} <span className="block font-normal text-soft sm:inline">{hint}</span>
      </legend>
      <div className="flex flex-wrap items-center gap-3">
        {colors.map((color) => (
          <input
            key={color}
            type="radio"
            name={title}
            aria-label={color}
            checked={isSame(color, value)}
            onChange={() => onChange(color)}
            style={{ background: color }}
            className="size-12 cursor-pointer appearance-none rounded-full outline-offset-3 transition-transform duration-150 checked:outline-3 checked:outline-ink active:scale-90"
          />
        ))}
        <label
          className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-full bg-ground pr-5 pl-2 text-lg font-semibold outline-offset-3 has-focus-visible:outline-3 ${isOwnColor ? "outline-3 outline-ink" : ""}`}
        >
          <span
            aria-hidden="true"
            className="size-8 rounded-full border border-line"
            style={{
              background: isOwnColor
                ? value
                : "conic-gradient(#e5484d, #f2b632, #46a758, #0091ff, #8e4ec6, #e5484d)",
            }}
          />
          Another color
          <input
            type="color"
            value={value.toLowerCase()}
            onChange={(event) => onChange(event.target.value.toUpperCase())}
            className="sr-only"
          />
        </label>
      </div>
    </fieldset>
  );
}
