export function ErrorNote({ children }: { children: string }) {
  if (!children) return null;
  return (
    <p role="alert" className="animate-rise rounded-2xl bg-red-700 p-4 font-semibold text-white">
      {children}
    </p>
  );
}
