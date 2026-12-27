const colors = {
  Green: "#0F3D2E",
  Teal: "#1F4E5F",
  Blue: "#1E3A8A",
  Purple: "#6D28D9",
  Pink: "#BE185D",
  Red: "#B91C1C",
  Orange: "#C2410C",
  Yellow: "#F2B632",
  Brown: "#78350F",
  Black: "#1F1F1F",
};

type Props = { value: string; onChange: (color: string) => void };

export function ColorPicker({ value, onChange }: Props) {
  return (
    <fieldset>
      <legend className="mb-2 text-lg font-semibold">Color</legend>
      <div className="grid grid-cols-5 justify-items-center gap-3 sm:grid-cols-10">
        {Object.entries(colors).map(([name, color]) => (
          <input
            key={name}
            type="radio"
            name="color"
            aria-label={name}
            checked={value.toUpperCase() === color}
            onChange={() => onChange(color)}
            style={{ background: color }}
            className="size-12 cursor-pointer appearance-none rounded-full outline-offset-3 transition-transform duration-150 checked:outline-3 checked:outline-ink active:scale-90"
          />
        ))}
      </div>
      <label className="mt-4 flex min-h-14 cursor-pointer items-center justify-between rounded-2xl bg-ground px-4 text-lg font-semibold">
        Use another color
        <input
          type="color"
          value={value.toLowerCase()}
          onChange={(event) => onChange(event.target.value.toUpperCase())}
          className="h-10 w-14 cursor-pointer"
        />
      </label>
    </fieldset>
  );
}
