type Props = {
  id: string;
  label: string;
  error?: string;
  help?: string;
  optional?: boolean;
  children: React.ReactNode;
};

/** Label, control, help and error in the site's form style. The control gets its id from the caller. */
export function Field({ id, label, error, help, optional, children }: Props) {
  return (
    <div className={"field" + (error ? " has-error" : "")}>
      <label htmlFor={id}>
        {label} {optional && <span className="opt">(optional)</span>}
      </label>
      {help && <p className="help" id={id + "-help"}>{help}</p>}
      {children}
      {error && <p className="field-error" id={id + "-error"} role="alert">{error}</p>}
    </div>
  );
}

/** A copy of an error map without one field, once that field has been corrected. */
export function clearError<T extends Record<string, string>>(errors: T, key: string): T {
  const next = { ...errors };
  delete next[key];
  return next;
}

/** aria attributes that tie a control to its help and error text. */
export const described = (id: string, error?: string, help?: string) => ({
  "aria-invalid": error ? (true as const) : undefined,
  "aria-describedby": [help && id + "-help", error && id + "-error"].filter(Boolean).join(" ") || undefined,
});
