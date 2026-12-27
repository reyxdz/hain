import { Button } from "@/components/ui/button";
import { checkPrice, Field, fieldClass } from "@/components/ui/field";

type Choice = { id: string; name: string; price: string };
export type ChoiceGroup = { id: string; name: string; isRequired: boolean; options: Choice[] };

type Props = { groups: ChoiceGroup[]; onChange: (groups: ChoiceGroup[]) => void };

const choice = (name = ""): Choice => ({ id: crypto.randomUUID(), name, price: "" });

/** Sizes, where guests pick one, and add-ons, where they pick any. */
export function ChoicesEditor({ groups, onChange }: Props) {
  const add = (group: Omit<ChoiceGroup, "id">) =>
    onChange([...groups, { ...group, id: crypto.randomUUID() }]);

  return (
    <div className="grid gap-4">
      {groups.map((group) => {
        const update = (changes: Partial<ChoiceGroup>) =>
          onChange(groups.map((other) => (other === group ? { ...group, ...changes } : other)));
        const updateChoice = (id: string, changes: Partial<Choice>) =>
          update({ options: group.options.map((o) => (o.id === id ? { ...o, ...changes } : o)) });

        return (
          <fieldset
            key={group.id}
            aria-label={group.name}
            className="grid animate-rise gap-3 rounded-3xl border-2 border-line p-3 sm:p-4"
          >
            <Field
              label="Guests choose"
              hint={group.isRequired ? "One only" : "As many as they want"}
              value={group.name}
              onChange={(event) => update({ name: event.target.value })}
              maxLength={40}
              required
              pattern=".*\S.*"
              title="Type a name"
            />
            <div className="flex gap-2 text-soft">
              <span className="flex-1">Choices</span>
              <span className="w-20 sm:w-24">Adds ₱</span>
              <span className="w-12" />
            </div>
            {group.options.map(({ id, name, price }) => (
              <div key={id} className="flex gap-2">
                <input
                  aria-label="Choice"
                  value={name}
                  onChange={(event) => updateChoice(id, { name: event.target.value })}
                  placeholder={group.isRequired ? "Large" : "Extra shot"}
                  maxLength={40}
                  required
                  pattern=".*\S.*"
                  title="Type a name"
                  className={`flex-1 ${fieldClass}`}
                />
                <input
                  aria-label={`Added price for ${name}`}
                  value={price}
                  onChange={(event) => {
                    checkPrice(event);
                    updateChoice(id, { price: event.target.value });
                  }}
                  inputMode="decimal"
                  placeholder="0"
                  className={`max-w-20 sm:max-w-24 ${fieldClass}`}
                />
                <button
                  type="button"
                  aria-label={`Remove ${name || "choice"}`}
                  disabled={group.options.length === 1}
                  onClick={() => update({ options: group.options.filter((o) => o.id !== id) })}
                  className="w-12 shrink-0 text-2xl text-soft disabled:opacity-30"
                >
                  ×
                </button>
              </div>
            ))}
            <div className="grid grid-cols-2 gap-2">
              <Button
                look="secondary"
                disabled={group.options.length >= 20}
                onClick={() => update({ options: [...group.options, choice()] })}
              >
                Add a choice
              </Button>
              <Button
                look="secondary"
                onClick={() => onChange(groups.filter((other) => other !== group))}
              >
                Remove all
              </Button>
            </div>
          </fieldset>
        );
      })}
      <div className="grid grid-cols-2 gap-2">
        <Button
          look="secondary"
          onClick={() =>
            add({ name: "Size", isRequired: true, options: [choice("Regular"), choice("Large")] })
          }
        >
          Add sizes
        </Button>
        <Button
          look="secondary"
          onClick={() => add({ name: "Add-ons", isRequired: false, options: [choice()] })}
        >
          Add add-ons
        </Button>
      </div>
    </div>
  );
}
