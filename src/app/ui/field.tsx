type Props = { label: string; error?: string; children: React.ReactNode };

export function Field({ label, error, children }: Props) {
  return (
    <>
      <label className="block font-medium">
        {label}
        {children}
      </label>
      {error && <p className="field-error">{error}</p>}
    </>
  );
}
