type Props<T extends string> = {
  title: string;
  name: string;
  value: T;
  choices: { value: T; label: string; hint?: string }[];
  onChange: (value: T) => void;
};

/** Big buttons for picking exactly one answer. */
export function ChoiceCards<T extends string>({ title, name, value, choices, onChange }: Props<T>) {
  return (
    <fieldset>
      <legend className="mb-2 text-lg font-semibold">{title}</legend>
      <div className="grid gap-2">
        {choices.map((choice) => (
          <label
            key={choice.value}
            className="flex min-h-14 cursor-pointer items-center gap-4 rounded-2xl bg-ground px-4 py-3 text-lg has-checked:outline-2 has-checked:outline-accent"
          >
            <input
              type="radio"
              name={name}
              checked={value === choice.value}
              onChange={() => onChange(choice.value)}
              className="size-6 shrink-0 accent-accent"
            />
            <span>
              <span className="block font-semibold">{choice.label}</span>
              {choice.hint && <span className="block text-soft">{choice.hint}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
