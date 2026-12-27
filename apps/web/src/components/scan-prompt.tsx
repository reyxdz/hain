export function ScanPrompt({ name }: { name: string }) {
  return (
    <main className="grid min-h-dvh animate-rise content-center justify-items-center gap-6 bg-accent p-8 text-center text-on-accent">
      <svg
        aria-hidden="true"
        viewBox="0 0 64 64"
        className="size-24"
        fill="none"
        stroke="currentColor"
      >
        <path
          strokeWidth="4"
          strokeLinecap="round"
          d="M6 20V6h14M44 6h14v14M58 44v14H44M20 58H6V44"
        />
        <path strokeWidth="6" d="M19 19h8v8h-8zM37 19h8v8h-8zM19 37h8v8h-8zM36 40h10M41 35v10" />
      </svg>
      <h1 className="text-4xl font-semibold tracking-tight">{name}</h1>
      <p className="max-w-72 text-lg">
        Open your phone's camera and scan the QR code on your table to order.
      </p>
    </main>
  );
}
