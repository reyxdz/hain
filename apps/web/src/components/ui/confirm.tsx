import type { ReactNode } from "react";
import { Button } from "./button";

type Props = {
  title: string;
  children: ReactNode;
  confirm: string;
  onConfirm: () => void;
  keep: string;
  onKeep: () => void;
  isBusy?: boolean;
};

/** Asks before doing something that is hard to undo. Goes inside a sheet. */
export function Confirm({ title, children, confirm, onConfirm, keep, onKeep, isBusy }: Props) {
  return (
    <div className="grid animate-rise gap-3 p-6">
      <h2 className="pr-12 text-3xl font-semibold tracking-tight">{title}</h2>
      <p className="mb-3 text-lg text-soft">{children}</p>
      <Button disabled={isBusy} onClick={onConfirm}>
        {confirm}
      </Button>
      <Button look="secondary" disabled={isBusy} onClick={onKeep}>
        {keep}
      </Button>
    </div>
  );
}
