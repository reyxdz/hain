type Props = {
  label: string;
  value: number;
  min: number;
  max?: number;
  onChange: (value: number) => void;
};

const button =
  "grid size-11 place-items-center rounded-full bg-ground text-2xl transition-transform duration-150 active:scale-90 disabled:opacity-40";

export function Stepper({ label, value, min, max = 50, onChange }: Props) {
  return (
    <fieldset className="flex items-center" aria-label={label}>
      <button
        type="button"
        aria-label="Less"
        className={button}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        −
      </button>
      <output
        key={value}
        className="w-10 animate-bump text-center text-lg font-semibold tabular-nums"
      >
        {value}
      </output>
      <button
        type="button"
        aria-label="More"
        className={button}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        +
      </button>
    </fieldset>
  );
}
