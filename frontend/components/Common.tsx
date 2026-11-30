import type { ReactNode } from "react";
export function Heading({
  label,
  title,
  children,
}: {
  label: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <header className="page-heading">
      <div className="section-kicker">
        <span />
        {label}
      </div>
      <h1>{title}</h1>
      {children && <p>{children}</p>}
    </header>
  );
}
export function Field({
  label,
  children,
  full = false,
}: {
  label: string;
  children: ReactNode;
  full?: boolean;
}) {
  return (
    <label className={"form-field" + (full ? " full" : "")}>
      {label}
      {children}
    </label>
  );
}
export function ServiceState({
  loading,
  error,
  reload,
}: {
  loading: boolean;
  error: string;
  reload: () => void;
}) {
  if (loading)
    return (
      <p className="status" role="status">
        Loading…
      </p>
    );
  if (error)
    return (
      <div className="service-error" role="status">
        <p>{error}</p>
        <button type="button" className="retry" onClick={reload}>
          Try again
        </button>
      </div>
    );
  return null;
}
