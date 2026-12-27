import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Loading } from "@/components/ui/loading";

type Props = { title: string; actions: ReactNode; isLoading: boolean; children: ReactNode };

/** The title, main actions and loading state of an owner screen. */
export function OwnerPage({ title, actions, isLoading, children }: Props) {
  return (
    <div className="mx-auto max-w-3xl print:hidden">
      <h1 className="mb-5 text-3xl font-semibold tracking-tight">{title}</h1>
      <div className="mb-5 grid grid-cols-2 gap-2 empty:hidden has-[>:only-child]:grid-cols-1">
        {!isLoading && actions}
      </div>
      {isLoading ? <Loading /> : children}
    </div>
  );
}

type EmptyProps = { title: string; children: ReactNode; action: string; onAction: () => void };

export function Empty({ title, children, action, onAction }: EmptyProps) {
  return (
    <div className="grid animate-rise gap-3 rounded-3xl bg-surface p-8 text-center">
      <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
      <p className="mb-3 text-lg text-soft">{children}</p>
      <Button onClick={onAction}>{action}</Button>
    </div>
  );
}
