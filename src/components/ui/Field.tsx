import type { InputHTMLAttributes } from "react";

type Props = { label: string; name: string; error?: string } & InputHTMLAttributes<HTMLInputElement>;

export function Field({ label, name, error, ...rest }: Props) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        name={name}
        required
        aria-invalid={!!error}
        aria-describedby={error ? `${name}-err` : undefined}
        {...rest}
      />
      {error && <small id={`${name}-err`} className="field-error">{error}</small>}
    </label>
  );
}
