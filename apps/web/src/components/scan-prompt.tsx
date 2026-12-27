import type { ReactNode } from "react";

type Props = { title: string; logo?: ReactNode };

export function ScanPrompt({ title, logo }: Props) {
  return (
    <main className="grid min-h-dvh animate-rise content-center justify-items-center gap-6 bg-accent p-8 text-center text-on-accent">
      {logo}
      <h1 className="text-4xl font-semibold tracking-tight text-balance break-words">{title}</h1>
      <p className="max-w-72 text-lg text-balance">
        Open your phone's camera and scan the QR code on your table to order.
      </p>
      <svg aria-hidden="true" viewBox="0 0 64 64" className="mt-4 size-20" fill="currentColor">
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M5 19V5h14M45 5h14v14M59 45v14H45M19 59H5V45"
        />
        <path d="M16 16h13v13H16zM35 16h13v13H35zM16 35h13v13H16zM35 35h5v5h-5zM43 43h5v5h-5zM43 35h5v5h-5zM35 43h5v5h-5z" />
      </svg>
    </main>
  );
}
