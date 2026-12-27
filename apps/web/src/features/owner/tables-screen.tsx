"use client";

import { useCallback, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { tableName } from "@/components/table-name";
import { Button } from "@/components/ui/button";
import { Sheet, useSheet } from "@/components/ui/sheet";
import { useStaff } from "@/features/staff/staff-gate";
import { StaffShell } from "@/features/staff/staff-shell";
import { AddTables } from "./add-tables";
import { type DiningTable, getTables } from "./api";
import { Empty, OwnerPage } from "./owner-page";
import { drawTableCard } from "./table-card";
import { TableEditor } from "./table-editor";
import { useData } from "./use-data";

export function TablesScreen() {
  const { restaurant } = useStaff();
  const load = useCallback(() => getTables(restaurant.id), [restaurant.id]);
  const { data: tables = [], problem, isLoaded, reload } = useData(load);
  const tableSheet = useSheet<DiningTable>();
  const addSheet = useSheet<true>();
  const [cards, setCards] = useState<string[]>([]);
  const [isPreparing, setIsPreparing] = useState(false);
  const paper = useRef<HTMLDivElement>(null);

  async function printAll() {
    setIsPreparing(true);
    const drawn = await Promise.all(tables.map((table) => drawTableCard(restaurant, table)));
    flushSync(() => setCards(drawn));
    await Promise.all(
      [...(paper.current?.querySelectorAll("img") ?? [])].map((card) => card.decode()),
    );
    setIsPreparing(false);
    window.print();
  }

  return (
    <StaffShell problem={problem}>
      <OwnerPage
        title="Tables"
        isLoading={!isLoaded}
        actions={
          tables.length > 0 && (
            <>
              <Button disabled={isPreparing} onClick={printAll}>
                Print all QR codes
              </Button>
              <Button look="surface" onClick={() => addSheet.open(true)}>
                Add tables
              </Button>
            </>
          )
        }
      >
        {tables.length === 0 ? (
          <Empty title="Add your tables" action="Add tables" onAction={() => addSheet.open(true)}>
            Each table gets its own QR code for guests to scan.
          </Empty>
        ) : (
          <>
            <p className="mb-4 text-lg text-soft">Tap a table to see its QR code.</p>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-3">
              {tables.map((table) => (
                <li key={table.id}>
                  <button
                    type="button"
                    onClick={() => tableSheet.open(table)}
                    className="grid h-full min-h-28 w-full content-center gap-1 rounded-3xl bg-surface p-4 text-center text-soft transition-transform duration-150 active:scale-[0.97]"
                  >
                    {tableName(table.label) !== table.label && "Table"}
                    <span className="text-3xl font-semibold tracking-tight break-words text-ink">
                      {table.label}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </OwnerPage>

      {/* Four cards fit on a page of A4 or short bond paper. */}
      <div ref={paper} className="hidden text-center text-[0] print:block">
        {cards.map((card) => (
          // biome-ignore lint/performance/noImgElement: drawn on this device.
          <img key={card} src={card} alt="" className="m-[1.5mm] inline-block w-[86mm]" />
        ))}
      </div>

      <Sheet label="Table" isOpen={tableSheet.isOpen} onClose={tableSheet.close}>
        {tableSheet.value && (
          <TableEditor
            key={tableSheet.key}
            table={tableSheet.value}
            onDone={async () => {
              await reload();
              tableSheet.close();
            }}
          />
        )}
      </Sheet>
      <Sheet label="Add tables" isOpen={addSheet.isOpen} onClose={addSheet.close}>
        {addSheet.value && (
          <AddTables
            key={addSheet.key}
            tables={tables}
            onDone={async () => {
              await reload();
              addSheet.close();
            }}
          />
        )}
      </Sheet>
    </StaffShell>
  );
}
