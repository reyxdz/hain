export function HainLogo({ className }: { className: string }) {
  return (
    <span className={`flex items-center gap-[0.35em] font-logo font-normal ${className}`}>
      <svg aria-hidden="true" viewBox="0 0 64 64" className="size-[1.1em]">
        <path fill="var(--logo)" d="M6 6h28a24 24 0 0 1 24 24v28H30A24 24 0 0 1 6 34z" />
        <circle cx="32" cy="32" r="14" fill="#f2b632" />
      </svg>
      Hain
    </span>
  );
}
