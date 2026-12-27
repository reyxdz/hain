"use client";

import { formatPeso } from "@hain/core";
import { startTransition, useCallback, useState, ViewTransition } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, useSheet } from "@/components/ui/sheet";
import { ItemPhoto } from "@/features/menu/item-photo";
import { useStaff } from "@/features/staff/staff-gate";
import { StaffShell } from "@/features/staff/staff-shell";
import type { MenuCategory, MenuEntry } from "@/server/services/restaurants";
import { getMenu, orderMenu } from "./api";
import { ItemEditor } from "./item-editor";
import { Empty, OwnerPage } from "./owner-page";
import { SectionEditor } from "./section-editor";
import { useData } from "./use-data";
import { useSave } from "./use-save";

export function MenuScreen() {
  const { restaurant } = useStaff();
  const load = useCallback(() => getMenu(restaurant.id), [restaurant.id]);
  const { data: categories = [], ...menu } = useData(load);
  const [isOrdering, setIsOrdering] = useState(false);
  const { isSaving, error, save } = useSave();
  const itemSheet = useSheet<{ item?: MenuEntry; categoryId: string }>();
  const sectionSheet = useSheet<{ category?: MenuCategory }>();

  const show = (next: MenuCategory[]) => startTransition(() => menu.setData(next));

  const saveOrder = () =>
    save(async () => {
      await orderMenu(categories.flatMap(({ id, items }) => [id, ...items.map((item) => item.id)]));
      setIsOrdering(false);
    });

  const actions = isOrdering ? (
    <Button disabled={isSaving} onClick={saveOrder}>
      Save this order
    </Button>
  ) : (
    categories.length > 0 && (
      <>
        <Button look="surface" onClick={() => sectionSheet.open({})}>
          Add a section
        </Button>
        <Button look="surface" onClick={() => setIsOrdering(true)}>
          Change the order
        </Button>
      </>
    )
  );

  return (
    <StaffShell problem={menu.problem || error}>
      <OwnerPage title="Menu" actions={actions} isLoading={!menu.isLoaded}>
        {categories.length === 0 && (
          <Empty
            title="Start your menu"
            action="Add a section"
            onAction={() => sectionSheet.open({})}
          >
            Sections group your food, like Coffee, Mains or Desserts.
          </Empty>
        )}
        <ul className="grid gap-5">
          {categories.map((category, index) => (
            <ViewTransition key={category.id}>
              <li className="rounded-3xl bg-surface p-5">
                <div className="flex min-h-12 items-center gap-3">
                  <h2 className="flex-1 text-2xl font-semibold tracking-tight">{category.name}</h2>
                  {isOrdering ? (
                    <MoveUp
                      name={category.name}
                      isFirst={index === 0}
                      onMove={() => show(moveUp(categories, index))}
                    />
                  ) : (
                    <button
                      type="button"
                      aria-label={`Edit the ${category.name} section`}
                      onClick={() => sectionSheet.open({ category })}
                      className="min-h-12 rounded-full bg-ground px-5 text-lg font-semibold"
                    >
                      Edit
                    </button>
                  )}
                </div>
                <ul className="my-3">
                  {category.items.map((item, itemIndex) => (
                    <ViewTransition key={item.id}>
                      <li className="flex items-center gap-3 border-b border-line">
                        <button
                          type="button"
                          disabled={isOrdering}
                          onClick={() => itemSheet.open({ item, categoryId: category.id })}
                          className="flex min-h-20 min-w-0 flex-1 items-center gap-4 py-2 text-left text-lg transition-transform duration-150 not-disabled:active:scale-[0.98]"
                        >
                          {item.photoUrl ? (
                            <ItemPhoto src={item.photoUrl} className="size-16 rounded-2xl" />
                          ) : (
                            <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-ground text-center text-sm text-soft">
                              No photo
                            </span>
                          )}
                          <span className="min-w-0 flex-1 font-semibold break-words">
                            {item.name}
                            {item.isSoldOut && (
                              <span className="block font-normal text-soft">Sold out</span>
                            )}
                          </span>
                          <span className="tabular-nums">{formatPeso(item.priceCentavos)}</span>
                        </button>
                        {isOrdering && (
                          <MoveUp
                            name={item.name}
                            isFirst={itemIndex === 0}
                            onMove={() =>
                              show(
                                categories.map((other) =>
                                  other === category
                                    ? { ...category, items: moveUp(category.items, itemIndex) }
                                    : other,
                                ),
                              )
                            }
                          />
                        )}
                      </li>
                    </ViewTransition>
                  ))}
                </ul>
                {!isOrdering && (
                  <Button
                    look="secondary"
                    onClick={() => itemSheet.open({ categoryId: category.id })}
                  >
                    Add to {category.name}
                  </Button>
                )}
              </li>
            </ViewTransition>
          ))}
        </ul>
      </OwnerPage>

      <Sheet label="Menu item" staysOpen isOpen={itemSheet.isOpen} onClose={itemSheet.close}>
        {itemSheet.value && (
          <ItemEditor
            key={itemSheet.key}
            {...itemSheet.value}
            categories={categories}
            onDone={async () => {
              await menu.reload();
              itemSheet.close();
            }}
          />
        )}
      </Sheet>
      <Sheet label="Section" isOpen={sectionSheet.isOpen} onClose={sectionSheet.close}>
        {sectionSheet.value && (
          <SectionEditor
            key={sectionSheet.key}
            {...sectionSheet.value}
            categories={categories}
            onDone={async () => {
              await menu.reload();
              sectionSheet.close();
            }}
          />
        )}
      </Sheet>
    </StaffShell>
  );
}

function moveUp<T>(list: T[], index: number) {
  const next = [...list];
  next.splice(index - 1, 0, ...next.splice(index, 1));
  return next;
}

type MoveUpProps = { name: string; isFirst: boolean; onMove: () => void };

function MoveUp({ name, isFirst, onMove }: MoveUpProps) {
  return (
    <button
      type="button"
      aria-label={`Move ${name} up`}
      disabled={isFirst}
      onClick={onMove}
      className="grid size-12 shrink-0 place-items-center rounded-full bg-accent text-on-accent transition-transform duration-150 active:scale-90 disabled:opacity-20"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className="size-5"
        fill="none"
        stroke="currentColor"
      >
        <path
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M8 13V3M3.5 7.5 8 3l4.5 4.5"
        />
      </svg>
    </button>
  );
}
